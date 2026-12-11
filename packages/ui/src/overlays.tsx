import * as Drop from '@radix-ui/react-dropdown-menu';
import * as Context from '@radix-ui/react-context-menu';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useRef } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { useThemePortal } from './theme.js';
import { IconButton } from './primitives.js';

export type Surface = 'solid' | 'glass';
interface MenuItemOptions {
  id: string;
  label: string;
  current?: boolean;
  icon?: ReactNode;
  shortcut?: string;
}

type MenuSelect = (event: Event) => void;

export type MenuAction = MenuItemOptions & (
  | { href: string; onSelect?: MenuSelect; disabled?: boolean }
  | { href?: string; onSelect: MenuSelect; disabled?: boolean }
  | { href?: string; onSelect?: MenuSelect; disabled: true }
);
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
        const disabled = item.disabled || (!item.href && !item.onSelect);
        return (
          <Item
            key={item.id}
            className="mi-menu-item"
            asChild={!!item.href}
            disabled={disabled}
            onSelect={disabled ? undefined : item.onSelect}
          >
            {item.href ? (
              <a href={disabled ? undefined : item.href} aria-current={item.current ? 'page' : undefined}>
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
  const portal = useThemePortal();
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
  const portal = useThemePortal();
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
  description?: ReactNode;
  closeLabel?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  surface?: Surface;
  dismissible?: boolean;
  returnFocusTo?: HTMLElement | null;
}
export function Inspector({
  title,
  description,
  closeLabel = '关闭检查器',
  open,
  onOpenChange,
  children,
  surface = 'solid',
  dismissible = true,
  returnFocusTo,
}: InspectorProps) {
  const portal = useThemePortal();
  const origin = useRef<Element | null>(null);
  const hasDescription = description != null && typeof description !== 'boolean' && description !== '';
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next || dismissible) onOpenChange(next);
      }}
    >
      {portal && (
        <Dialog.Portal container={portal}>
          <Dialog.Overlay className="mi-scrim" />
          <Dialog.Content
            className="mi-inspector mi-overlay"
            data-surface={surface}
            {...(hasDescription ? {} : { 'aria-describedby': undefined })}
            onEscapeKeyDown={(event) => {
              if (!dismissible) event.preventDefault();
            }}
            onInteractOutside={(event) => {
              if (!dismissible) event.preventDefault();
            }}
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
                <IconButton label={closeLabel} disabled={!dismissible}>
                  <X />
                </IconButton>
              </Dialog.Close>
            </header>
            {hasDescription && (
              <Dialog.Description asChild>
                <div className="mi-inspector-description">{description}</div>
              </Dialog.Description>
            )}
            {children}
          </Dialog.Content>
        </Dialog.Portal>
      )}
    </Dialog.Root>
  );
}
