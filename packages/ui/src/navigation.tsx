import * as Primitive from '@radix-ui/react-tabs';
import { Menu } from 'lucide-react';
import { cloneElement, useLayoutEffect, useRef, type ReactElement, type ReactNode } from 'react';
import { DesktopSections, MobileSections, NavLink, type NavigationSection } from './section-navigation.js';
import { Dropdown } from './overlays.js';
import { ThemeToggle } from './theme.js';
import { IconButton } from './primitives.js';

export type { NavigationGroup, NavigationSection } from './section-navigation.js';

export interface NavigationLink {
  label: string;
  href: string;
  current?: boolean;
  external?: boolean;
}
export interface TopBarProps {
  brand: ReactNode;
  links?: NavigationLink[];
  sections?: readonly NavigationSection[];
  navigation?: ReactNode;
  mobileNavigation?: ReactNode;
  themeControl?: ReactNode;
  search?: ReactNode;
  actions?: ReactNode;
  sticky?: boolean;
}
export function TopBar({
  brand,
  links = [],
  sections = [],
  navigation,
  mobileNavigation,
  themeControl,
  search,
  actions,
  sticky = false,
}: TopBarProps) {
  const grouped = sections.length > 0;
  const desktop = navigation === undefined && grouped ? (
    <DesktopSections sections={sections} links={links} />
  ) : navigation === undefined && links.length ? (
    <nav className="mi-topbar-links" aria-label="主导航">
      {links.map((link) => (
        <NavLink link={link} key={link.href} />
      ))}
    </nav>
  ) : navigation;
  const mobile = mobileNavigation === undefined && grouped ? (
    <MobileSections sections={sections} links={links} />
  ) : mobileNavigation === undefined && links.length ? (
    <Dropdown
      label="页面导航"
      trigger={
        <IconButton label="打开导航">
          <Menu />
        </IconButton>
      }
      items={links.map((link) => ({ id: link.href, ...link }))}
    />
  ) : mobileNavigation;
  const theme = themeControl === undefined ? <ThemeToggle /> : themeControl;

  return (
    <header data-grouped={grouped || undefined} className={'mi-topbar' + (sticky ? ' mi-sticky' : '')}>
      <div className="mi-topbar-inner">
        <div className="mi-brand">{brand}</div>
        {desktop != null && <div className="mi-desktop-nav">{desktop}</div>}
        {search && <div className="mi-bar-search">{search}</div>}
        {(actions != null || mobile != null || theme != null) && (
          <div className="mi-bar-end">
            {actions}
            {mobile != null && <div className="mi-mobile-nav">{mobile}</div>}
            {theme}
          </div>
        )}
      </div>
    </header>
  );
}

export type TabVariant = 'underline' | 'text';

interface Choice {
  value: string;
  label: string;
  badge?: ReactNode;
  disabled?: boolean;
}

function Caption({ label, badge }: Pick<Choice, 'label' | 'badge'>) {
  return <><span className="mi-tab-label">{label}</span>{badge}</>;
}

// Scroll the strip only. scrollIntoView on a sticky tab can move the entire document.
function reveal(item: HTMLElement) {
  const strip = item.parentElement;
  if (!strip || strip.scrollWidth <= strip.clientWidth) return;
  const bounds = strip.getBoundingClientRect();
  const box = item.getBoundingClientRect();
  if (box.left < bounds.left + 3) strip.scrollLeft += box.left - bounds.left - 3;
  else if (box.right > bounds.right - 3) strip.scrollLeft += box.right - bounds.right + 3;
}

function useActiveItem() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const strip = ref.current!;
    function sync() {
      const item = strip.querySelector<HTMLElement>('.mi-tab-item:is([aria-current="page"], [aria-pressed="true"], [aria-selected="true"])');
      if (item) reveal(item);
    }
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(strip, { subtree: true, childList: true, attributeFilter: ['aria-current', 'aria-pressed', 'aria-selected'] });
    const size = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(sync);
    size?.observe(strip);
    return () => { observer.disconnect(); size?.disconnect(); };
  }, []);
  return ref;
}

export interface TabItem extends Choice {
  content: ReactNode;
}
export interface TabsProps {
  variant?: TabVariant;
  label: string;
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  keepMounted?: boolean;
  actions?: ReactNode;
}
export function Tabs({ variant = 'underline', items, label, value, defaultValue, onValueChange, keepMounted, actions }: TabsProps) {
  const list = (
    <Primitive.List ref={useActiveItem()} data-variant={variant} aria-label={label} className="mi-tab-list">
      {items.map((item) => (
        <Primitive.Trigger
          key={item.value}
          className="mi-tab-item"
          value={item.value}
          disabled={item.disabled}
          onFocus={(e) => reveal(e.currentTarget)}
        >
          <Caption {...item} />
        </Primitive.Trigger>
      ))}
    </Primitive.List>
  );
  return (
    <Primitive.Root
      className="mi-tabs"
      value={value}
      defaultValue={defaultValue ?? items[0]?.value}
      onValueChange={onValueChange}
    >
      {actions == null ? list : <div className="mi-tab-row">{list}{actions}</div>}
      {items.map((item) => (
        <Primitive.Content key={item.value} value={item.value} forceMount={keepMounted || undefined} className="mi-tab-panel">
          {item.content}
        </Primitive.Content>
      ))}
    </Primitive.Root>
  );
}

export type TabNavItem = Omit<Choice, 'disabled'> & { end?: boolean } & (
  | { disabled: true; asChild?: never; href?: never; children?: never }
  | { disabled?: false; asChild?: false; href: string; children?: never }
  | { disabled?: false; asChild: true; children: ReactElement; href?: never }
);
export interface TabNavProps {
  variant?: TabVariant;
  label: string;
  value: string;
  items: TabNavItem[];
  actions?: ReactNode;
  className?: string;
}

export function TabNav({ variant = 'underline', label, value, items, actions, className = '' }: TabNavProps) {
  return (
    <nav aria-label={label} className={('mi-tab-row ' + className).trim()}>
      <div ref={useActiveItem()} data-variant={variant} className="mi-tab-list">
        {items.map((item) => {
          const props = {
            key: item.value,
            className: 'mi-tab-item' + (item.end ? ' mi-tab-end' : ''),
            'aria-current': item.value === value ? 'page' as const : undefined,
          };
          const caption = <Caption {...item} />;
          if (item.disabled) return (
            <span key={item.value} className={props.className} role="link" aria-disabled="true">{caption}</span>
          );
          if (item.asChild) return cloneElement(item.children, props, caption);
          return <a key={item.value} className={props.className} aria-current={props['aria-current']} href={item.href}>{caption}</a>;
        })}
      </div>
      {actions}
    </nav>
  );
}

export interface ViewSwitcherProps {
  variant?: TabVariant;
  label: string;
  value: string;
  items: Choice[];
  onValueChange: (value: string) => void;
  className?: string;
}
export function ViewSwitcher({ variant = 'underline', label, items, value, onValueChange, className = '' }: ViewSwitcherProps) {
  return (
    <div ref={useActiveItem()} data-variant={variant} role="group" aria-label={label} className={('mi-tab-list ' + className).trim()}>
      {items.map((item) => (
        <button key={item.value} type="button" className="mi-tab-item" disabled={item.disabled}
          aria-pressed={value === item.value} onClick={() => onValueChange(item.value)}>
          <Caption {...item} />
        </button>
      ))}
    </div>
  );
}
