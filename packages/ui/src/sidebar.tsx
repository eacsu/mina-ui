import { useRef, useState, type ReactNode, type RefObject } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, IconButton, type ButtonProps } from './primitives.js';

type Side = 'left' | 'right';

export interface SidebarProps {
  id: string;
  title: string;
  children: ReactNode;
  side?: Side;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  width?: number;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  onWidthChange?: (width: number) => void;
  resizable?: boolean;
  returnFocusTo?: RefObject<HTMLElement | null>;
}

export function SidebarToggle({ controls, open, onOpenChange, ...props }: ButtonProps & {
  controls: string; open: boolean; onOpenChange: (open: boolean) => void;
}) {
  return <Button variant="ghost" {...props} aria-controls={controls} aria-expanded={open}
    onClick={() => onOpenChange(!open)} />;
}

export function Sidebar({
  id, title, children, side = 'right', open, defaultOpen = false, onOpenChange,
  width, defaultWidth = 360, minWidth = 280, maxWidth = 600, onWidthChange,
  resizable = true, returnFocusTo,
}: SidebarProps) {
  const [visible, setVisible] = useState(defaultOpen);
  const [size, setSize] = useState(defaultWidth);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ x: 0, width: 0 });
  const expanded = open ?? visible;
  const sign = side === 'right' ? -1 : 1;
  const limit = (value: number) => Math.round(Math.min(maxWidth, Math.max(minWidth, value)));
  const actual = limit(width ?? size);
  const Arrow = side === 'right' ? ChevronRight : ChevronLeft;
  function resize(value: number) {
    const next = limit(value);
    setSize(next);
    onWidthChange?.(next);
  }
  function close() {
    setVisible(false);
    onOpenChange?.(false);
    returnFocusTo?.current?.focus();
  }
  return (
    <aside className="mi-sidebar" id={id} aria-label={title} inert={!expanded}
      data-side={side} data-dragging={dragging} style={{ width: expanded ? actual : 0 }}
      onKeyDown={event => {
        if (event.key === 'Escape' && !event.defaultPrevented) {
          event.stopPropagation();
          close();
        }
      }}>
      <div className="mi-sidebar-surface" style={{ width: actual }}>
        {resizable && <div role="separator" aria-label={'调整' + title + '宽度'}
          aria-orientation="vertical" aria-valuenow={actual} aria-valuemin={Math.min(minWidth, maxWidth)}
          aria-valuemax={maxWidth} tabIndex={0} className="mi-sidebar-grip"
          onPointerDown={event => {
            if (event.button !== 0 || !event.isPrimary) return;
            drag.current = { x: event.clientX, width: actual };
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragging(true);
          }}
          onPointerMove={event => {
            if (event.currentTarget.hasPointerCapture(event.pointerId))
              resize(drag.current.width + sign * (event.clientX - drag.current.x));
          }}
          onLostPointerCapture={() => setDragging(false)}
          onDoubleClick={() => resize(defaultWidth)}
          onKeyDown={event => {
            const step = event.shiftKey ? 40 : 10;
            switch (event.key) {
              case 'ArrowLeft': resize(actual - step * sign); break;
              case 'ArrowRight': resize(actual + step * sign); break;
              case 'Home': resize(minWidth); break;
              case 'End': resize(maxWidth); break;
              case 'Enter': resize(defaultWidth); break;
              default: return;
            }
            event.preventDefault();
          }}
        />}
        <header>
          <h2>{title}</h2>
          <IconButton variant="ghost" label={'收起' + title} onClick={close}><Arrow size={16} /></IconButton>
        </header>
        <div className="mi-sidebar-body">{children}</div>
      </div>
    </aside>
  );
}
