import * as Primitive from '@radix-ui/react-tabs';
import { Menu } from 'lucide-react';
import type { ReactNode } from 'react';
import { Dropdown } from './overlays.js';
import { ThemeToggle } from './theme.js';
import { IconButton } from './primitives.js';

export interface NavigationLink {
  label: string;
  href: string;
  current?: boolean;
}
export interface TopBarProps {
  brand: ReactNode;
  links?: NavigationLink[];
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
  navigation,
  mobileNavigation,
  themeControl,
  search,
  actions,
  sticky = false,
}: TopBarProps) {
  const desktop = navigation === undefined && links.length ? (
    <nav className="mi-topbar-links" aria-label="主导航">
      {links.map((link) => (
        <a key={link.href} href={link.href} aria-current={link.current ? 'page' : undefined}>
          {link.label}
        </a>
      ))}
    </nav>
  ) : navigation;
  const mobile = mobileNavigation === undefined && links.length ? (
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
    <header className={'mi-topbar' + (sticky ? ' mi-sticky' : '')}>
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
export interface TabItem {
  value: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
}
export interface TabsProps {
  label: string;
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}
export function Tabs({ items, label, value, defaultValue, onValueChange }: TabsProps) {
  return (
    <Primitive.Root
      className="mi-tabs"
      value={value}
      defaultValue={defaultValue ?? items[0]?.value}
      onValueChange={onValueChange}
    >
      <Primitive.List aria-label={label} className="mi-tab-list">
        {items.map((item) => (
          <Primitive.Trigger
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            onFocus={(e) => e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })}
          >
            <span>{item.label}</span>
          </Primitive.Trigger>
        ))}
      </Primitive.List>
      {items.map((item) => (
        <Primitive.Content key={item.value} value={item.value} className="mi-tab-panel">
          {item.content}
        </Primitive.Content>
      ))}
    </Primitive.Root>
  );
}
