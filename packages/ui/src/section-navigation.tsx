import * as Modal from '@radix-ui/react-dialog';
import { IconButton } from './primitives.js';
import { useThemePortal } from './theme.js';
import { ArrowLeft, ArrowUpRight, ChevronRight, Menu, X } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent, type PointerEventHandler } from 'react';
import type { NavigationLink } from './navigation.js';

export interface NavigationGroup {
  label: string;
  prominent?: boolean;
  links: readonly NavigationLink[];
}

export interface NavigationSection {
  id: string;
  label: string;
  groups: readonly NavigationGroup[];
}

interface SectionProps {
  sections: readonly NavigationSection[];
  links: readonly NavigationLink[];
}

export function NavLink({ link, ...events }: {
  link: NavigationLink;
  onPointerEnter?: PointerEventHandler<HTMLAnchorElement>;
  onPointerLeave?: PointerEventHandler<HTMLAnchorElement>;
}) {
  return (
    <a {...events} href={link.href} aria-current={link.current ? 'page' : undefined}
      target={link.external ? '_blank' : undefined} rel={link.external ? 'noopener noreferrer' : undefined}>
      {link.label}
      {link.external && <ArrowUpRight aria-label="在新窗口打开" />}
    </a>
  );
}

function Groups({ section }: { section: NavigationSection }) {
  return <div className="mi-nav-groups">
    {section.groups.map(group => (
      <div className="mi-nav-group" key={group.label} data-prominent={group.prominent || undefined}>
        <div className="mi-nav-caption">{group.label}</div>
        {group.links.map(link => <NavLink key={link.href} link={link} />)}
      </div>
    ))}
  </div>;
}

function isCurrent(section: NavigationSection) {
  return section.groups.some(group => group.links.some(link => link.current));
}

export function DesktopSections({ sections, links }: SectionProps) {
  const id = useId();
  const nav = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [active, setActive] = useState<string>();
  const [previous, setPrevious] = useState<string>();
  const section = sections.find(item => item.id === active);
  const outgoing = sections.find(item => item.id === previous);

  function cancel() { window.clearTimeout(timer.current); }
  function show(next?: string) {
    cancel();
    if (next === active) return;
    setPrevious(active);
    setActive(next);
  }
  function hover(event: PointerEvent, next?: string) {
    if (event.pointerType !== 'mouse') return;
    cancel();
    if (next !== active) timer.current = window.setTimeout(() => show(next), 250);
  }
  function leave(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    cancel();
    if (active) timer.current = window.setTimeout(() => show(), 180);
  }
  useEffect(() => cancel, []);
  useEffect(() => {
    if (!previous) return;
    const cleanup = window.setTimeout(() => setPrevious(undefined), 200);
    return () => window.clearTimeout(cleanup);
  }, [previous, active]);

  // The measured page never shrinks with the animated clipping window.
  useLayoutEffect(() => {
    const root = nav.current!;
    const page = content.current;
    if (!section || !page) {
      root.style.setProperty('--mi-nav-height', '0px');
      return;
    }
    const bar = root.closest('header')!;
    function measure() {
      const bottom = bar.getBoundingClientRect().bottom;
      if (!root.getClientRects().length || bottom <= 0) {
        show();
        return;
      }
      root.style.setProperty('--mi-nav-top', bottom + 'px');
      root.style.setProperty('--mi-nav-height', page!.offsetHeight + 'px');
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(page);
    observer.observe(bar);
    window.addEventListener('scroll', measure, true);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('resize', measure);
    };
  }, [section]);

  useEffect(() => {
    const root = nav.current!;
    const outside = (event: Event) => {
      if (!root.contains(event.target as Node)) show();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (root.contains(document.activeElement)) root.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
      show();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [active]);

  return (
    <nav className="mi-section-nav" aria-label="主导航" ref={nav} data-open={!!section}
      onClick={event => { if ((event.target as Element).closest('a')) show(); }}>
      <div className="mi-nav-strip" onPointerEnter={cancel} onPointerLeave={leave}>
        {sections.map((item, index) => (
          <button type="button" key={item.id} aria-controls={id} aria-expanded={section === item}
            data-current={isCurrent(item) || undefined}
            onPointerEnter={event => hover(event, item.id)}
            onPointerLeave={cancel}
            onClick={() => show(section === item ? undefined : item.id)}
            onKeyDown={event => {
              cancel();
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                show(item.id);
                requestAnimationFrame(() => content.current?.querySelector('a')?.focus());
              }
              if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                event.preventDefault();
                const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + sections.length) % sections.length;
                event.currentTarget.parentElement!.querySelectorAll('button')[next].focus();
                if (section) show(sections[next].id);
              }
            }}>
            {item.label}
          </button>
        ))}
        {links.map(link => <NavLink key={link.href} link={link}
          onPointerEnter={event => hover(event)} onPointerLeave={cancel} />)}
      </div>
      <div className="mi-nav-veil" aria-hidden="true" onPointerEnter={leave} onClick={() => show()} />
      <div className="mi-nav-panel" id={id} role="region" aria-label={section?.label}
        aria-hidden={!section} inert={!section} onPointerEnter={cancel} onPointerLeave={leave}>
        {outgoing && <div className="mi-nav-outgoing" key={outgoing.id} inert aria-hidden="true">
          <Groups section={outgoing} />
        </div>}
        {section && <div key={section.id} className="mi-nav-page" ref={content}>
          <Groups section={section} />
        </div>}
      </div>
    </nav>
  );
}

export function MobileSections({ sections, links }: SectionProps) {
  const portal = useThemePortal();
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(false);
  const [active, setActive] = useState<string>();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const origin = useRef<HTMLButtonElement | null>(null);
  const section = sections.find(item => item.id === active);

  function toggle(next: boolean) {
    setOpen(next);
    if (!next) {
      setDetail(false);
      setActive(undefined);
      origin.current = null;
    }
  }

  useLayoutEffect(() => {
    if (!open) return;
    const button = trigger.current!;
    const bar = button.closest('header')!;
    function sync() {
      if (!button.getClientRects().length) {
        toggle(false);
        return;
      }
      const rect = button.getBoundingClientRect();
      const style = panel.current?.style;
      style?.setProperty('--mi-nav-top', bar.getBoundingClientRect().bottom + 'px');
      style?.setProperty('--mi-nav-close-x', rect.left + 'px');
      style?.setProperty('--mi-nav-close-y', rect.top + 'px');
    }
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(bar);
    observer.observe(button);
    window.addEventListener('resize', sync);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', sync);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (section && detail) {
      back.current?.focus({ preventScroll: true });
      back.current?.parentElement?.scrollTo(0, 0);
    } else origin.current?.focus({ preventScroll: true });
  }, [section, detail]);

  return (
    <Modal.Root open={open} onOpenChange={toggle}>
      <Modal.Trigger asChild>
        <IconButton label="打开导航" ref={trigger}><Menu /></IconButton>
      </Modal.Trigger>
      {portal && <Modal.Portal container={portal}>
        <Modal.Overlay className="mi-mobile-veil" />
        <Modal.Content className="mi-mobile-panel" ref={panel} aria-describedby={undefined}
          onEscapeKeyDown={event => {
            if (!detail) return;
            event.preventDefault();
            setDetail(false);
          }}>
          <Modal.Title className="mi-nav-sr">页面导航</Modal.Title>
          <Modal.Close asChild>
            <IconButton className="mi-nav-close" label="关闭导航"><X /></IconButton>
          </Modal.Close>
          <nav aria-label="主导航" className="mi-mobile-stack" data-detail={detail}
            onClick={event => { if ((event.target as Element).closest('a')) toggle(false); }}>
            <div className="mi-mobile-level" inert={detail}>
              {sections.map(item => (
                <button type="button" key={item.id} data-current={isCurrent(item) || undefined}
                  onClick={event => { origin.current = event.currentTarget; setActive(item.id); setDetail(true); }}>
                  {item.label}<ChevronRight aria-hidden="true" />
                </button>
              ))}
              {links.map(link => <NavLink key={link.href} link={link} />)}
            </div>
            <div className="mi-mobile-level" inert={!detail}>
              <button type="button" className="mi-nav-back" ref={back} aria-label="返回主导航"
                onClick={() => setDetail(false)}><ArrowLeft aria-hidden="true" />{section?.label}</button>
              {section && <Groups section={section} />}
            </div>
          </nav>
        </Modal.Content>
      </Modal.Portal>}
    </Modal.Root>
  );
}
