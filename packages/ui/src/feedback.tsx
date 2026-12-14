import * as Hint from '@radix-ui/react-tooltip';
import * as Message from '@radix-ui/react-toast';
import { CircleAlert, CircleCheck, Info, LoaderCircle, TriangleAlert, X } from 'lucide-react';
import { cloneElement, createContext, useCallback, useContext, useRef, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IconButton } from './primitives.js';
import { useThemePortal } from './theme.js';

export interface TooltipProps {
  trigger: ReactElement<{ title?: string }>;
  content: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  delayDuration?: number;
}
export function Tooltip({ trigger, content, side = 'top', delayDuration = 350 }: TooltipProps) {
  const portal = useThemePortal();
  return (
    <Hint.Provider delayDuration={delayDuration}>
      <Hint.Root>
        <Hint.Trigger asChild>{cloneElement(trigger, { title: undefined })}</Hint.Trigger>
        {portal && (
          <Hint.Portal container={portal}>
            <Hint.Content className="mi-tooltip" side={side} sideOffset={6} collisionPadding={12}>
              {content}
            </Hint.Content>
          </Hint.Portal>
        )}
      </Hint.Root>
    </Hint.Provider>
  );
}

export interface LoadingProps {
  active?: boolean;
  label?: string;
  children?: ReactNode;
}
export function Loading({ active = true, label = '加载中…', children }: LoadingProps) {
  const indicator = active && (
    <span className="mi-loading" role="status">
      <LoaderCircle aria-hidden="true" />
      {label}
    </span>
  );
  if (children == null) return indicator || null;
  return (
    <div className="mi-loading-region">
      <div aria-busy={active} inert={active}>{children}</div>
      {active && <div className="mi-loading-mask">{indicator}</div>}
    </div>
  );
}

const icons = { info: Info, success: CircleCheck, warning: TriangleAlert, error: CircleAlert };
export interface ToastOptions {
  title: string;
  description?: string;
  tone?: keyof typeof icons;
  duration?: number;
}
export interface ToastProps extends ToastOptions {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeLabel?: string;
}
export function Toast({
  tone = 'info', title, description, duration, open, onOpenChange, closeLabel = '关闭消息',
}: ToastProps) {
  const Icon = icons[tone];
  return (
    <Message.Root className="mi-toast" data-tone={tone} open={open} onOpenChange={onOpenChange}
      type={tone === 'error' ? 'foreground' : 'background'} duration={duration === 0 ? Infinity : duration}>
      <Icon aria-hidden="true" />
      <div>
        <Message.Title className="mi-toast-title">{title}</Message.Title>
        {description && <Message.Description className="mi-toast-description">{description}</Message.Description>}
      </div>
      <Message.Close asChild><IconButton label={closeLabel}><X /></IconButton></Message.Close>
    </Message.Root>
  );
}

type Notify = (options: ToastOptions) => () => void;
const ToastContext = createContext<Notify | null>(null);

export interface ToastProviderProps {
  children: ReactNode;
  duration?: number;
  limit?: number;
}
export function ToastProvider({ children, duration = 4000, limit = 3 }: ToastProviderProps) {
  const portal = useThemePortal();
  const [queue, setQueue] = useState<(ToastOptions & { id: number })[]>([]);
  const nextId = useRef(0);
  const dismiss = useCallback((id: number) => {
    setQueue(items => items.filter(item => item.id !== id));
  }, []);
  const notify = useCallback<Notify>(options => {
    const id = ++nextId.current;
    setQueue(items => [...items, { ...options, id }]);
    return () => dismiss(id);
  }, [dismiss]);
  return (
    <ToastContext.Provider value={notify}>
      <Message.Provider label="消息" duration={duration === 0 ? Infinity : duration}>
        {children}
        {queue.slice(0, Math.max(1, limit)).map(({ id, ...options }) => (
          <Toast key={id} {...options} onOpenChange={open => { if (!open) dismiss(id); }} />
        ))}
        {portal && createPortal(
          <Message.Viewport className="mi-toast-stack" label="消息通知（{hotkey}）" />, portal,
        )}
      </Message.Provider>
    </ToastContext.Provider>
  );
}
export function useToast(): Notify {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error('useToast 需要放在 ToastProvider 内');
  return notify;
}
