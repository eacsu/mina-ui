import * as Drop from '@radix-ui/react-dropdown-menu';
import * as Context from '@radix-ui/react-context-menu';
import * as Alert from '@radix-ui/react-alert-dialog';
import * as Pop from '@radix-ui/react-popover';
import * as Modal from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { Fragment, useRef, useState } from 'react';
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { useThemePortal } from './theme.js';
import { Button, IconButton, ScrollArea } from './primitives.js';

export type Surface = 'solid' | 'glass';
interface MenuItemOptions {
  id: string;
  label: string;
  current?: boolean;
  external?: boolean;
  icon?: ReactNode;
  shortcut?: string;
  groupLabel?: string;
  separatorBefore?: boolean;
  tone?: 'default' | 'danger';
}

type MenuSelect = (event: Event) => void;

export type MenuAction = MenuItemOptions & (
  | { href: string; onSelect?: MenuSelect; disabled?: boolean }
  | { href?: string; onSelect: MenuSelect; disabled?: boolean }
  | { href?: string; onSelect?: MenuSelect; disabled: true }
);
function MenuItems({ items, context = false }: { items: MenuAction[]; context?: boolean }) {
  const Label = context ? Context.Label : Drop.Label;
  const Separator = context ? Context.Separator : Drop.Separator;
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
          <Fragment key={item.id}>
          {item.separatorBefore && <Separator className="mi-menu-divider" />}
          {item.groupLabel && <Label className="mi-menu-label">{item.groupLabel}</Label>}
          <Item
            data-tone={item.tone}
            className="mi-menu-item"
            asChild={!!item.href}
            disabled={disabled}
            onSelect={disabled ? undefined : item.onSelect}
          >
            {item.href ? (
              <a href={disabled ? undefined : item.href} aria-current={item.current ? 'page' : undefined}
                target={item.external ? '_blank' : undefined} rel={item.external ? 'noopener noreferrer' : undefined}>
                {content}
              </a>
            ) : (
              content
            )}
          </Item>
          </Fragment>
        );
      })}
    </>
  );
}
export interface MenuProps {
  label: string;
  trigger: ReactElement;
  items: MenuAction[];
  header?: ReactNode;
  surface?: Surface;
}
export function Dropdown({ label, trigger, items, header, surface = 'glass' }: MenuProps) {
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
            {header && <div className="mi-menu-header">{header}</div>}
            <MenuItems items={items} />
          </Drop.Content>
        </Drop.Portal>
      )}
    </Drop.Root>
  );
}
export function ContextMenu({ label, trigger, items, header, surface = 'glass' }: MenuProps) {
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
            {header && <div className="mi-menu-header">{header}</div>}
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
    <Modal.Root
      open={open}
      onOpenChange={(next) => {
        if (next || dismissible) onOpenChange(next);
      }}
    >
      {portal && (
        <Modal.Portal container={portal}>
          <Modal.Overlay className="mi-scrim" />
          <Modal.Content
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
              <Modal.Title>{title}</Modal.Title>
              <Modal.Close asChild>
                <IconButton label={closeLabel} disabled={!dismissible}>
                  <X />
                </IconButton>
              </Modal.Close>
            </header>
            {hasDescription && (
              <Modal.Description asChild>
                <div className="mi-inspector-description">{description}</div>
              </Modal.Description>
            )}
            {children}
          </Modal.Content>
        </Modal.Portal>
      )}
    </Modal.Root>
  );
}

export interface PopoverProps {
  label: string;
  trigger: ReactElement;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  surface?: Surface;
  align?: 'start' | 'center' | 'end';
  side?: 'top' | 'right' | 'bottom' | 'left';
}
export function Popover({
  trigger, label, children, open, defaultOpen, onOpenChange,
  surface = 'glass', align = 'start', side = 'bottom',
}: PopoverProps) {
  const portal = useThemePortal();
  return (
    <Pop.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} modal={false}>
      <Pop.Trigger asChild>{trigger}</Pop.Trigger>
      {portal && (
        <Pop.Portal container={portal}>
          <Pop.Content aria-label={label} className="mi-popover mi-overlay" data-surface={surface}
            side={side} align={align} sideOffset={6} collisionPadding={12}>
            {children}
          </Pop.Content>
        </Pop.Portal>
      )}
    </Pop.Root>
  );
}

interface ModalProps {
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusTo?: HTMLElement | null;
  busy?: boolean;
}

function useFocusReturn(target?: HTMLElement | null) {
  const origin = useRef<Element | null>(null);
  return {
    onOpenAutoFocus: () => { origin.current = document.activeElement; },
    onCloseAutoFocus: (event: Event) => {
      const element = target?.isConnected ? target : origin.current;
      if (element instanceof HTMLElement && element.isConnected) {
        event.preventDefault();
        element.focus({ preventScroll: true });
      }
    },
  };
}

interface PanelProps extends ModalProps {
  children: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  closeLabel?: string;
  dismissible?: boolean;
}
type PanelSize = 'sm' | 'md' | 'lg';

export interface DialogProps extends PanelProps {
  size?: PanelSize | 'xl' | 'fullscreen';
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  scroll?: 'body' | 'dialog';
  mobileFullscreen?: boolean;
}

export interface DrawerProps extends PanelProps {
  size?: PanelSize;
  side?: 'left' | 'right' | 'bottom';
}

export function Drawer({ side = 'right', size = 'sm', closeLabel = '关闭抽屉', ...props }: DrawerProps) {
  return <DialogPanel {...props} closeLabel={closeLabel} size={size} side={side} />;
}

export function Dialog(props: DialogProps) {
  return <DialogPanel {...props} />;
}

function DialogPanel({
  open, onOpenChange, title, description, children, footer, closeLabel = '关闭',
  size = 'md', dismissible = true, busy = false, returnFocusTo, side,
  width, height, scroll, mobileFullscreen = size === 'xl',
}: DialogProps & Pick<DrawerProps, 'side'>) {
  const bodyScroll = scroll === 'body' || (!scroll && (height != null || size === 'xl' || size === 'fullscreen'));
  const portal = useThemePortal();
  const focus = useFocusReturn(returnFocusTo);
  const locked = busy || !dismissible;
  return (
    <Modal.Root open={open} onOpenChange={(next) => { if (next || !locked) onOpenChange(next); }}>
      {portal && (
        <Modal.Portal container={portal}>
          <Modal.Overlay className={side ? 'mi-modal-mask mi-drawer-mask' : 'mi-modal-mask'} />
          <Modal.Content className={side ? 'mi-dialog mi-drawer' : 'mi-dialog'}
            data-size={size} data-side={side} aria-busy={busy}
            data-scroll={side ? undefined : bodyScroll ? 'body' : 'dialog'}
            data-mobile-fullscreen={mobileFullscreen || undefined}
            style={{ width, height }}
            {...(!description ? { 'aria-describedby': undefined } : {})}
            {...focus}
            onEscapeKeyDown={(e) => { if (locked) e.preventDefault(); }}
            onInteractOutside={(e) => { if (locked) e.preventDefault(); }}>
            <header>
              <Modal.Title>{title}</Modal.Title>
              <Modal.Close asChild>
                <IconButton label={closeLabel} disabled={locked}><X /></IconButton>
              </Modal.Close>
            </header>
            {description && <Modal.Description asChild><div className="mi-dialog-description">{description}</div></Modal.Description>}
            <div className="mi-dialog-body" inert={busy}>{children}</div>
            {footer && <footer inert={busy}>{footer}</footer>}
          </Modal.Content>
        </Modal.Portal>
      )}
    </Modal.Root>
  );
}

export interface DialogSplitProps {
  primary: ReactNode;
  secondary: ReactNode;
  primaryLabel: string;
  secondaryLabel: string;
  ratio?: '1:1' | '3:2' | '2:1';
}

export function DialogSplit({
  primary, secondary, primaryLabel, secondaryLabel, ratio = '3:2',
}: DialogSplitProps) {
  return (
    <div className="mi-dialog-split" data-ratio={ratio}>
      <ScrollArea label={primaryLabel}>{primary}</ScrollArea>
      <ScrollArea label={secondaryLabel}>{secondary}</ScrollArea>
    </div>
  );
}

export interface ConfirmDialogProps extends ModalProps {
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'default' | 'danger';
  onConfirm: () => void | Promise<void>;
}
export function ConfirmDialog({
  open, onOpenChange, title, description, onConfirm, confirmLabel = '确认',
  cancelLabel = '取消', tone = 'default', busy = false, returnFocusTo,
}: ConfirmDialogProps) {
  const portal = useThemePortal();
  const focus = useFocusReturn(returnFocusTo);
  const inFlight = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const locked = pending || busy;
  async function submit() {
    if (locked || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setError('');
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (reason) {
      setError(reason instanceof Error && reason.message ? reason.message : '操作失败，请重试。');
    } finally {
      setPending(false);
      inFlight.current = false;
    }
  }
  return (
    <Alert.Root open={open} onOpenChange={(next) => {
      if (!locked) {
        setError('');
        onOpenChange(next);
      }
    }}>
      {portal && (
        <Alert.Portal container={portal}>
          <Alert.Overlay className="mi-modal-mask" />
          <Alert.Content className="mi-dialog" data-size="sm" aria-busy={locked}
            {...focus} onEscapeKeyDown={(e) => { if (locked) e.preventDefault(); }}>
            <Alert.Title>{title}</Alert.Title>
            <Alert.Description asChild><div className="mi-dialog-description">{description}</div></Alert.Description>
            <div className="mi-confirm-feedback">
              {error && <div role="alert" data-tone="danger">{error}</div>}
            </div>
            <footer>
              <Alert.Cancel asChild><Button disabled={locked}>{cancelLabel}</Button></Alert.Cancel>
              <Button className="mi-confirm-submit" variant={tone === 'danger' ? 'secondary' : 'primary'}
                data-tone={tone} disabled={locked} onClick={submit}>
                <span aria-hidden={locked}>{confirmLabel}</span>
                <span aria-hidden={!locked}>处理中…</span>
              </Button>
            </footer>
          </Alert.Content>
        </Alert.Portal>
      )}
    </Alert.Root>
  );
}
