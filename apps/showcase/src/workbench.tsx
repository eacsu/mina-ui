import { useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  Box,
  Database,
  FileText,
  Expand,
  LayoutGrid,
  List,
  MoreHorizontal,
  PanelRight,
  Pencil,
  SlidersHorizontal,
  Trash2,
  Star,
} from 'lucide-react';
import {
  Button,
  CardAction,
  CardGrid,
  ContextMenu,
  Dialog,
  Drawer,
  Field,
  Select,
  Loading,
  Tooltip,
  useToast,
  ConfirmDialog,
  TextField,
  Dropdown,
  IconButton,
  Inspector,
  ListRow,
  MetaList,
  ObjectTitle,
  ResourceCard,
  ScrollArea,
  SearchInput,
  Tabs,
  Toolbar,
  type MenuAction,
} from '@eacsu/mina-ui';

import { ResourceDetailDialog } from './large-dialog';

const resources = [
  {
    id: 'waveform-archive',
    name: '语音片段集',
    type: '数据集',
    detail: '以采样率和说话人分组的录音片段。',
    icon: AudioLines,
  },
  {
    id: 'baseline-asr',
    name: '转写基线模型',
    type: '模型',
    detail: '用于对照不同录音条件下的转写结果。',
    icon: Box,
  },
  {
    id: 'field-notes',
    name: '观测记录',
    type: '文档',
    detail: '记录样本选择与人工校对过程。',
    icon: FileText,
  },
  {
    id: 'evaluation-set',
    name: '评估样本',
    type: '数据集',
    detail: '用于比较模型输出的固定样本集合。',
    icon: Database,
  },
  {
    id: 'speaker-encoder',
    name: '声纹编码器',
    type: '模型',
    detail: '将说话人片段转换成特征向量。',
    icon: Box,
  },
  {
    id: 'annotation-guide',
    name: '标注手册',
    type: '文档',
    detail: '摘录、校对和保存语音标注的操作说明。',
    icon: FileText,
  },
];
type Resource = (typeof resources)[number];
const resourceTypes = ['数据集', '模型', '文档'];
const typeOptions = resourceTypes.map(label => ({ label, value: label }));
function matchesQuery(resource: Resource, query: string) {
  const search = query.trim().toLowerCase();
  return [resource.name, resource.id, resource.type].some(text => text.toLowerCase().includes(search));
}

export function Workbench() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('全部');
  const [cards, setCards] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [detail, setDetail] = useState<Resource>();
  const [selected, setSelected] = useState<Resource>();
  const [tab, setTab] = useState('all');
  const origin = useRef<HTMLElement | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [records, setRecords] = useState<Resource[]>(resources);
  const [editing, setEditing] = useState<Resource>();
  const [removing, setRemoving] = useState<Resource>();
  const [draft, setDraft] = useState<Resource>();
  const [saving, setSaving] = useState(false);
  const notify = useToast();
  useEffect(() => {
    if (!saving || !draft) return;
    const timer = window.setTimeout(() => {
      setRecords(rows => rows.map(item => item.id === draft.id ? draft : item));
      if (type !== '全部' && type !== draft.type) setType('全部');
      if (!matchesQuery(draft, query)) setQuery('');
      setSaving(false);
      setDraft(undefined);
      notify({ tone: 'success', title: '资源属性已保存', description: draft.name });
    }, 800);
    return () => window.clearTimeout(timer);
  }, [draft, saving, notify, type, query]);
  const matches = records.filter(
    (r) =>
      (type === '全部' || r.type === type) &&
      (tab === 'all' || favorites.has(r.id)) &&
      matchesQuery(r, query),
  );
  function toggle(id: string) {
    if (selected?.id === id && tab === 'saved' && favorites.has(id)) {
      origin.current = searchInput.current;
    }
    setFavorites((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function inspect(item: Resource) {
    origin.current = document.getElementById('resource-' + item.id);
    setSelected(item);
  }
  function actions(item: Resource): MenuAction[] {
    return [
      { id: 'details', label: '查看详情', icon: <PanelRight />, onSelect: () => inspect(item) },
      { id: 'full-detail', label: '完整资源详情', icon: <Expand />, onSelect: () => {
        origin.current = document.getElementById('resource-' + item.id);
        setDetail(item);
      } },
      {
        id: 'favorite',
        label: favorites.has(item.id) ? '取消收藏' : '收藏',
        icon: <Star />,
        onSelect: () => toggle(item.id),
      },
      { id: 'properties', label: '编辑属性', icon: <SlidersHorizontal />, onSelect: () => {
        origin.current = document.getElementById('resource-' + item.id);
        setDraft(item);
      } },
      { id: 'rename', label: '重命名', icon: <Pencil />, onSelect: () => {
        origin.current = document.getElementById('resource-' + item.id);
        setEditing(item);
      } },
      { id: 'remove', label: '移除资源', icon: <Trash2 />, tone: 'danger', separatorBefore: true,
        onSelect: () => { origin.current = document.getElementById('resource-' + item.id); setRemoving(item); } },
    ];
  }
  const Directory = cards ? CardGrid : 'div';
  const body = (
    <>
      <Toolbar label="筛选和视图">
        <SearchInput
          ref={searchInput}
          aria-label="搜索资源"
          placeholder="搜索名称或标识"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Dropdown
          label="筛选类型"
          trigger={<Button>类型 · {type}</Button>}
          items={['全部', ...resourceTypes].map((label) => ({
            id: label,
            label,
            onSelect: () => setType(label),
          }))}
        />
        <span className="toolbar-spacer" />
        <Tooltip content="切换到列表" trigger={
          <IconButton label="列表视图" aria-pressed={!cards} onClick={() => setCards(false)}>
            <List />
          </IconButton>
        } />
        <Tooltip content="切换到卡片" trigger={
          <IconButton label="卡片视图" aria-pressed={cards} onClick={() => setCards(true)}>
            <LayoutGrid />
          </IconButton>
        } />
      </Toolbar>
      <small className="result-count" role="status">
        {matches.length} 个资源
      </small>
      {matches.length ? (
        <ScrollArea label="资源目录" className="resource-scroll">
          <Directory>
            {matches.map((item) => {
              const open = { id: 'resource-' + item.id, onClick: () => inspect(item) };
              const items = actions(item);
              const star = favorites.has(item.id) && <Star aria-label="已收藏" className="favorited" />;
              const more = (
                <Dropdown
                  label="资源操作"
                  items={items}
                  trigger={
                    <IconButton label={item.name + '的更多操作'}>
                      <MoreHorizontal />
                    </IconButton>
                  }
                />
              );
              return cards ? (
                <ResourceCard
                  key={item.id}
                  title={item.name}
                  leading={<item.icon aria-hidden="true" />}
                  description={item.detail}
                  footer={<><MetaList items={[item.type, item.id]} />{star}</>}
                  actions={more}
                  renderAction={(title) => (
                    <ContextMenu
                      label="资源操作"
                      items={items}
                      trigger={<CardAction {...open} aria-label={`${item.name} ${item.id}`}>{title}</CardAction>}
                    />
                  )}
                />
              ) : (
                <ListRow key={item.id}>
                  <ContextMenu
                    label="资源操作"
                    items={items}
                    trigger={
                      <button {...open} className="resource-open">
                        <item.icon />
                        <ObjectTitle title={item.name} meta={item.id} />
                      </button>
                    }
                  />
                  {star}
                  <span className="resource-type">{item.type}</span>
                  {more}
                </ListRow>
              );
            })}
          </Directory>
        </ScrollArea>
      ) : (
        <div className="empty">
          <p>{tab === 'saved' && !favorites.size ? '还没有收藏的资源' : '没有匹配的资源'}</p>
          <Button
            onClick={() => {
              setQuery('');
              setType('全部');
              setTab('all');
            }}
          >
            查看全部资源
          </Button>
        </div>
      )}
    </>
  );
  return (
    <main className="workbench">
      <h1>资源目录</h1>
      <p className="intro">在本地示例中查找、查看和收藏资源。</p>
      <Tabs
        label="资源范围"
        value={tab}
        onValueChange={setTab}
        items={[
          { value: 'all', label: '全部资源', content: body },
          { value: 'saved', label: '已收藏', content: body },
        ]}
      />
      <ResourceDetailDialog resource={detail} onClose={() => setDetail(undefined)} returnFocusTo={origin.current} />
      <Drawer open={!!draft} onOpenChange={next => { if (!next) setDraft(undefined); }}
        title="编辑属性" busy={saving}
        description={<span role="status">{saving ? '正在保存属性，请稍候。' : '更改仅保留在本页，刷新后恢复示例。'}</span>}
        returnFocusTo={origin.current} footer={<>
          <Button disabled={saving} onClick={() => setDraft(undefined)}>取消</Button>
          <Button disabled={saving} variant="primary" onClick={() => setSaving(true)}>保存属性</Button>
        </>}>
        {draft && (
          <Loading active={saving} label="正在保存…">
            <div className="resource-editor">
              <ObjectTitle title={draft.name} meta={draft.id} />
              <Field label="资源类型" renderControl={props => (
                <Select {...props} options={typeOptions} value={draft.type}
                  onValueChange={value => setDraft({ ...draft, type: value })} />
              )} />
              <Field label="资源说明" renderControl={props => (
                <textarea {...props} value={draft.detail}
                  onChange={event => setDraft({ ...draft, detail: event.target.value })} />
              )} />
            </div>
          </Loading>
        )}
      </Drawer>
      <Dialog open={!!editing} onOpenChange={next => { if (!next) setEditing(undefined); }}
        title="重命名资源" returnFocusTo={origin.current} size="sm" footer={<>
          <Button onClick={() => setEditing(undefined)}>取消</Button>
          <Button variant="primary" disabled={!editing?.name.trim()} onClick={() => {
            if (!editing) return;
            if (query && !editing.name.toLowerCase().includes(query.trim().toLowerCase())) setQuery('');
            setRecords(rows => rows.map(row => row.id === editing.id ? { ...editing, name: editing.name.trim() } : row));
            setEditing(undefined);
          }}>保存</Button>
        </>}>
        {editing && <TextField label="资源名称" value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} />}
      </Dialog>
      <ConfirmDialog open={!!removing} onOpenChange={next => { if (!next) setRemoving(undefined); }}
        title="移除资源？" description={`从示例目录移除「${removing?.name}」。刷新页面可恢复。`}
        tone="danger" confirmLabel="移除" returnFocusTo={origin.current}
        onConfirm={() => {
          origin.current = searchInput.current;
          setRecords(rows => rows.filter(row => row.id !== removing?.id));
          if (removing && favorites.has(removing.id)) toggle(removing.id);
        }} />
      <Inspector
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(undefined);
        }}
        title={selected?.name ?? '资源详情'}
        surface="glass"
        returnFocusTo={origin.current}
      >
        {selected && (
          <div className="inspector-body">
            <ObjectTitle title={selected.type} meta={selected.id} />
            <p>{selected.detail}</p>
            <Button onClick={() => toggle(selected.id)}>
              <Star />
              {favorites.has(selected.id) ? '取消收藏' : '收藏'}
            </Button>
          </div>
        )}
      </Inspector>
    </main>
  );
}
