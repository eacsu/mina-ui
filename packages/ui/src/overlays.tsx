import * as Drop from '@radix-ui/react-dropdown-menu';
import * as Context from '@radix-ui/react-context-menu';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useRef } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { useMinaTheme } from './theme.js';
import { IconButton } from './primitives.js';

export type Surface = 'solid' | 'glass';
export interface MenuAction {
  label: string;
  onSelect?: () => void;
  href?: string;
  current?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  shortcut?: string;
}
function MenuItems({ items, context = false }: { items: MenuAction[]; context?: boolean }) {
  const Item = context ? Context.Item : Drop.Item;
  return (
    <>
      {items.map((item) => {
        const content = (
          <>
            {item.icon}
            <span>{item.label}</span>
            {item.shortcut && <kbd>{item.shortcut}</kbd>}
          </>
        );
        return (
          <Item
            key={item.label}
            className="mi-menu-item"
            asChild={!!item.href}
            disabled={item.disabled}
            onSelect={item.onSelect}
          >
            {item.href ? (
              <a href={item.href} aria-current={item.current ? 'page' : undefined}>
                {content}
              </a>
            ) : (
              content
            )}
          </Item>
        );
      })}
    </>
  );
}
export interface MenuProps {
  label: string;
  trigger: ReactElement;
  items: MenuAction[];
  surface?: Surface;
}
export function Dropdown({ label, trigger, items, surface = 'solid' }: MenuProps) {
  const { portal } = useMinaTheme();
  return (
    <Drop.Root modal={false}>
      <Drop.Trigger asChild>{trigger}</Drop.Trigger>
      {portal && (
        <Drop.Portal container={portal}>
          <Drop.Content
            className="mi-menu mi-overlay"
            aria-label={label}
            data-surface={surface}
            align="end"
            sideOffset={6}
            collisionPadding={12}
          >
            <MenuItems items={items} />
          </Drop.Content>
        </Drop.Portal>
      )}
    </Drop.Root>
  );
}
export function ContextMenu({ label, trigger, items, surface = 'solid' }: MenuProps) {
  const { portal } = useMinaTheme();
  const origin = useRef<HTMLElement | null>(null);
  return (
    <Context.Root modal={false}>
      <Context.Trigger
        asChild
        onContextMenu={(e) => {
          origin.current = e.currentTarget;
        }}
      >
        {trigger}
      </Context.Trigger>
      {portal && (
        <Context.Portal container={portal}>
          <Context.Content
            className="mi-menu mi-overlay"
            aria-label={label}
            data-surface={surface}
            collisionPadding={12}
            onCloseAutoFocus={(e) => {
              if (origin.current?.isConnected) {
                e.preventDefault();
                origin.current.focus();
              }
            }}
          >
            <MenuItems items={items} context />
          </Context.Content>
        </Context.Portal>
      )}
    </Context.Root>
  );
}
export interface InspectorProps {
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  surface?: Surface;
  returnFocusTo?: HTMLElement | null;
}
export function Inspector({
  title,
  open,
  onOpenChange,
  children,
  surface = 'solid',
  returnFocusTo,
}: InspectorProps) {
  const { portal } = useMinaTheme();
  const origin = useRef<Element | null>(null);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {portal && (
        <Dialog.Portal container={portal}>
          <Dialog.Overlay className="mi-scrim" />
          <Dialog.Content
            className="mi-inspector mi-overlay"
            data-surface={surface}
            aria-describedby={undefined}
            onOpenAutoFocus={() => {
              origin.current = document.activeElement;
            }}
            onCloseAutoFocus={(e) => {
              const target = returnFocusTo ?? origin.current;
              if (target instanceof HTMLElement && target.isConnected) {
                e.preventDefault();
                target.focus();
              }
            }}
          >
            <header>
              <Dialog.Title>{title}</Dialog.Title>
              <Dialog.Close asChild>
                <IconButton label="关闭检查器">
                  <X />
                </IconButton>
              </Dialog.Close>
            </header>
            {children}
          </Dialog.Content>
        </Dialog.Portal>
      )}
    </Dialog.Root>
  );
}
