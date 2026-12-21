import {
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
  type ReactNode,
  type ComponentProps,
} from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, ChevronDown, RotateCcw, X, ArrowDown, CircleAlert } from 'lucide-react';
import { Tooltip } from './feedback.js';
import { Dialog } from './overlays.js';
import { Button, IconButton } from './primitives.js';
import { ViewSwitcher } from './navigation.js';

export interface LogEvent {
  id: string;
  type: string;
  receivedAt: number;
  details?: readonly { label: string; value: string }[];
}
export function groupLogEvents<T extends LogEvent>(events: readonly T[]) {
  const groups: T[][] = [];
  for (const e of events) {
    const prev = groups.at(-1);
    if (prev?.[0].type === e.type) prev.push(e);
    else groups.push([e]);
  }
  return groups;
}
function stamp(ms: number) {
  const date = new Date(ms);
  return (
    date.toLocaleTimeString('zh-CN', { hour12: false }) +
    '.' +
    String(date.getMilliseconds()).padStart(3, '0')
  );
}
export function EventLog<T extends LogEvent>({
  events,
  categories = [],
  category = (e) => e.type,
  range,
  onLocate,
  renderEvent,
  activeId,
  empty = '等待事件',
}: {
  events: readonly T[];
  categories?: readonly { key: string; label: string }[];
  category?: (e: T) => string;
  range?: { start: number; end: number };
  onLocate?: (e: T) => void;
  renderEvent?: (e: T) => ReactNode;
  activeId?: string;
  empty?: string;
}) {
  const [filter, set] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const [follow, setFollow] = useState(true);
  const groups = useMemo(
    () =>
      groupLogEvents(
        range ? events.filter((e) => e.receivedAt >= range.start && e.receivedAt < range.end) : events,
      ),
    [events, range],
  );
  const visible = groups.filter((g) => !filter || category(g[0]) === filter);
  const count = visible.reduce((sum, g) => sum + g.length, 0);
  useEffect(() => {
    if (follow && ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [groups, filter, follow]);
  useEffect(() => {
    if (!activeId) return;
    const row = Array.from(ref.current?.querySelectorAll<HTMLElement>('[data-event-id]') ?? []).find(
      (r) => r.dataset.eventId === activeId,
    );
    const details = row?.closest('details');
    if (details) {
      setFollow(false);
      details.open = true;
      row?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeId, filter]);
  return (
    <section className="mi-event-log">
      <div className="mi-analysis-tools">
        {categories.length > 0 && (
          <ViewSwitcher
            label="日志分类"
            variant="text"
            value={filter}
            onValueChange={set}
            items={[
              { value: '', label: '全部', badge: events.length },
              ...categories.map((c) => ({
                value: c.key,
                label: c.label,
                badge: events.filter((e) => category(e) === c.key).length,
              })),
            ]}
          />
        )}
        <small>
          {count} / {events.length} 条事件 · {visible.length} / {groups.length} 组
        </small>
      </div>
      <div
        ref={ref}
        className="mi-events-scroll"
        onScroll={({ currentTarget: s }) => setFollow(s.scrollHeight - s.scrollTop - s.clientHeight < 8)}
      >
        {!count && <p>{events.length ? '当前分类暂无事件' : empty}</p>}
        {visible.map((g) => (
          <details key={g[0].id}>
            <summary>
              <ChevronDown size={14} />
              <time>{stamp(g[0].receivedAt)}</time>
              <code>{g[0].type}</code>
              <strong>× {g.length}</strong>
            </summary>
            {g.map((e) => (
              <div data-event-id={e.id} aria-current={activeId === e.id} key={e.id}>
                {onLocate ? (
                  <Button variant="ghost" onClick={() => onLocate(e)}>
                    {stamp(e.receivedAt)}
                  </Button>
                ) : (
                  <time>{stamp(e.receivedAt)}</time>
                )}
                {renderEvent ? (
                  renderEvent(e)
                ) : e.details?.length ? (
                  <dl>
                    {e.details.map((d, i) => (
                      <div key={i}>
                        <dt>{d.label}</dt>
                        <dd>{d.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  '无关键字段'
                )}
              </div>
            ))}
          </details>
        ))}
      </div>
      {!follow && (
        <Button variant="ghost" onClick={() => setFollow(true)}>
          <ArrowDown size={16} />
          回到最新
        </Button>
      )}
    </section>
  );
}

export function ActivityIndicator({
  viewers = [],
  before,
  children,
  revision,
  ...props
}: ComponentProps<'span'> & {
  viewers?: readonly string[];
  before?: string;
  revision?: string | number;
}) {
  const [last, done] = useState<string | number>();
  const show = revision != null && revision !== last && before != null;
  useEffect(() => {
    if (!show) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      done(revision);
      return;
    }
    const timer = setTimeout(() => done(revision), 160);
    return () => clearTimeout(timer);
  }, [show, revision]);
  const label = viewers.join('、');
  const body = (
    <span
      {...props}
      className={'mi-activity ' + (props.className || '')}
      data-viewing={!!label}
      tabIndex={props.tabIndex ?? (label ? 0 : undefined)}
    >
      {before == null ? (
        children
      ) : (
        <span key={revision} aria-live="polite" className={show ? 'mi-rev-out' : 'mi-rev-in'}>
          {show ? before : children}
        </span>
      )}
    </span>
  );
  return label ? <Tooltip content={label} trigger={body} /> : body;
}

export interface RevisionItem {
  revision: number;
  actor: string;
  at: string;
  before: string;
  after: string;
  agent?: boolean;
  conflict?: boolean;
  description?: ReactNode;
}
export function RevisionHistory({
  items,
  onSelect,
}: {
  items: readonly RevisionItem[];
  onSelect?: (r: RevisionItem) => void;
}) {
  return (
    <ol className="mi-history">
      {items.map((item) => (
        <li key={item.revision}>
          <strong>
            {item.agent ? '智能体 · ' : ''}
            {item.actor}
          </strong>{' '}
          <time dateTime={item.at}>{new Date(item.at).toLocaleString('zh-CN')}</time>
          {item.conflict && (
            <span role="status">
              <CircleAlert size={14} /> 需要核对
            </span>
          )}
          {item.description}
          <dl>
            <dt>修订前</dt>
            <dd>
              <del>{item.before}</del>
            </dd>
            <dt>修订后</dt>
            <dd>{item.after}</dd>
          </dl>
          {onSelect && (
            <Button variant="ghost" onClick={() => onSelect(item)}>
              查看版本 {item.revision}
            </Button>
          )}
        </li>
      ))}
    </ol>
  );
}

export function TaskProgress({
  title,
  stages = [],
  current,
  startedAt,
  status,
  detail,
  error,
  onRetry,
  onCancel,
  pending,
  expanded,
  children,
}: {
  title: string;
  stages?: readonly (readonly [string, string])[];
  current?: string;
  startedAt?: number;
  status: 'waiting' | 'running' | 'disconnected' | 'failed' | 'cancelled' | 'completed';
  detail?: ReactNode;
  error?: ReactNode;
  onRetry?: () => void;
  onCancel?: () => void;
  pending?: boolean;
  expanded?: boolean;
  children?: ReactNode;
}) {
  const [now, tick] = useState(Date.now);
  const running = status === 'running';
  useEffect(() => {
    if (!running || startedAt == null) return;
    tick(Date.now());
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(t);
  }, [running, startedAt]);
  const elapsed = running && startedAt != null ? Math.max(0, Math.floor((now - startedAt) / 1000)) : null;
  return (
    <section className="mi-task">
      <div className="mi-analysis-tools">
        <strong role="status">{title}</strong>
        {status === 'disconnected' && <span>连接中断</span>}
        {elapsed !== null && <time>已等待 {elapsed} 秒</time>}
        {detail}
        {onRetry && (
          <Button disabled={pending} onClick={onRetry}>
            <RotateCcw size={14} />
            重试
          </Button>
        )}
        {onCancel && (
          <Button disabled={pending} onClick={onCancel}>
            <X size={14} />
            取消
          </Button>
        )}
      </div>
      {running && <progress aria-label={title} />}
      {elapsed !== null && elapsed >= 30 && <p>本阶段耗时较长，正在等待结果。</p>}
      {error && <p role="alert">{error}</p>}
      {stages.length > 0 && (
        <details open={expanded}>
          <summary>查看处理阶段</summary>
          <ol>
            {stages.map(([key, label]) => (
              <li key={key} aria-current={key === current ? 'step' : undefined}>
                {label}
                {key === current && <small> 当前阶段</small>}
              </li>
            ))}
          </ol>
          {children}
        </details>
      )}
    </section>
  );
}

// Move one portal target. Editors remain mounted, including nested scroll positions.
export function FullscreenRegion({
  title,
  children,
  className = '',
  paneClassName = '',
  buttonLabel = '全屏阅读',
}: {
  title: string;
  children: ReactNode;
  className?: string;
  paneClassName?: string;
  buttonLabel?: string;
}) {
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const home = useRef<HTMLDivElement | null>(null);
  const [pane] = useState(() => (typeof document === 'undefined' ? null : document.createElement('div')));
  const move = useCallback(
    (host: HTMLElement) => {
      if (!pane) return;
      const scroll = [pane, ...pane.querySelectorAll<HTMLElement>('*')]
        .filter((n) => n.scrollTop || n.scrollLeft)
        .map((n) => [n, n.scrollTop, n.scrollLeft] as const);
      pane.className = 'mi-region-pane ' + paneClassName;
      host.append(pane);
      for (const [n, top, left] of scroll) {
        n.scrollTop = top;
        n.scrollLeft = left;
      }
    },
    [pane, paneClassName],
  );
  const inline = useCallback(
    (node: HTMLDivElement) => {
      home.current = node;
      move(node);
      return () => {
        home.current = null;
      };
    },
    [move],
  );
  const modal = useCallback(
    (node: HTMLDivElement) => {
      move(node);
      return () => {
        if (home.current) move(home.current);
      };
    },
    [move],
  );
  return (
    <div className={'mi-region ' + className}>
      <div className="mi-region-actions">
        <Tooltip
          content={buttonLabel}
          trigger={
            <IconButton label={buttonLabel} onClick={(e) => setOpener(e.currentTarget)}>
              <Maximize2 />
            </IconButton>
          }
        />
      </div>
      <div className="mi-region-slot" ref={inline} />
      {pane && createPortal(children, pane)}
      {opener && (
        <Dialog
          open
          size="fullscreen"
          height="100dvh"
          title={title}
          closeLabel="退出全屏"
          returnFocusTo={opener}
          onOpenChange={(o) => {
            if (!o) setOpener(null);
          }}
        >
          <div className="mi-region-modal" ref={modal} />
        </Dialog>
      )}
    </div>
  );
}

export function useSplitView({
  storageKey,
  breakpoint = 900,
  defaultRatio = 0.4,
  minPrimary = 320,
  minSecondary = 280,
}: {
  storageKey?: string;
  breakpoint?: number;
  defaultRatio?: number;
  minPrimary?: number;
  minSecondary?: number;
} = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [ratio, setRatio] = useState(() => {
    try {
      const n = storageKey ? Number(localStorage.getItem(storageKey)) : 0;
      if (n > 0 && n < 1) return n;
    } catch {
      /* private browsing */
    }
    return defaultRatio;
  });
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    setWidth(node.clientWidth);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const wide = width >= Math.max(breakpoint, minPrimary + minSecondary + 12);
  const maxWidth = Math.max(minSecondary, width - minPrimary - 12);
  const clamp = (n: number) => Math.max(minSecondary, Math.min(maxWidth, n));
  function onWidthChange(n: number) {
    if (!wide) return;
    const next = clamp(n) / width;
    setRatio(next);
    try {
      if (storageKey) localStorage.setItem(storageKey, String(next));
    } catch {
      /* optional */
    }
  }
  return {
    ref,
    wide,
    width,
    ratio,
    sidebar: {
      width: wide ? clamp(width * ratio) : width,
      minWidth: wide ? minSecondary : 0,
      maxWidth: wide ? maxWidth : width,
      defaultWidth: width * defaultRatio,
      resizable: wide,
      onWidthChange,
    },
  };
}
export function ResponsiveSplitView({
  primary,
  secondary,
  primaryLabel,
  secondaryLabel,
  ...options
}: Parameters<typeof useSplitView>[0] & {
  primary: ReactNode;
  secondary: ReactNode;
  primaryLabel: string;
  secondaryLabel: string;
}) {
  const { ref, wide, sidebar: s } = useSplitView(options);
  const [side, setSide] = useState('main');
  return (
    <div
      ref={ref}
      className="mi-split"
      style={wide ? { gridTemplateColumns: 'minmax(0,1fr) 12px ' + s.width + 'px' } : {}}
    >
      {!wide && (
        <ViewSwitcher
          label="切换分栏"
          items={[
            { value: 'main', label: primaryLabel },
            { value: 'side', label: secondaryLabel },
          ]}
          value={side}
          onValueChange={setSide}
        />
      )}
      <section aria-label={primaryLabel} hidden={!wide && side !== 'main'}>
        {primary}
      </section>
      {wide && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="调整分栏"
          tabIndex={0}
          aria-valuenow={Math.round(s.width)}
          aria-valuemin={s.minWidth}
          aria-valuemax={s.maxWidth}
          onDoubleClick={() => s.onWidthChange(s.defaultWidth)}
          onKeyDown={(e) => {
            if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
              e.preventDefault();
              s.onWidthChange(
                e.key === 'Home'
                  ? s.minWidth
                  : e.key === 'End'
                    ? s.maxWidth
                    : s.width + (e.key === 'ArrowLeft' ? 16 : -16),
              );
            }
          }}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId) && ref.current)
              s.onWidthChange(ref.current.getBoundingClientRect().right - e.clientX - 6);
          }}
        />
      )}
      <section aria-label={secondaryLabel} hidden={!wide && side !== 'side'}>
        {secondary}
      </section>
    </div>
  );
}
