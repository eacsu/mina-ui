import { Slot } from '@radix-ui/react-slot';
import { useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type ReactElement } from 'react';

type RegionProps = ComponentPropsWithRef<'div'>;
export interface CardProps extends RegionProps {
  outlined?: boolean;
  variant?: 'default' | 'flat';
}

export function Card({ variant = 'default', outlined, className = '', ...props }: CardProps) {
  const classes = ['mi-card', variant === 'flat' && 'mi-card-flat', outlined && 'mi-outlined', className];
  return <div className={classes.filter(Boolean).join(' ')} {...props} />;
}

export type CardActionProps =
  | (ComponentPropsWithRef<'button'> & { href?: never; asChild?: false })
  | (ComponentPropsWithRef<'a'> & { href: string; asChild?: false })
  | (ComponentPropsWithRef<typeof Slot> & { asChild: true; href?: never; children: ReactElement });

export function CardAction(action: CardActionProps) {
  const classes = `mi-card-action ${action.className ?? ''}`;
  if (action.asChild) {
    const { asChild, ...props } = action;
    return <Slot {...props} className={classes} />;
  }
  const { asChild, className, ...props } = action;
  if (props.href !== undefined) return <a className={classes} {...props} />;
  return <button type="button" className={classes} {...props} />;
}

export function CardActions({ className = '', ...props }: RegionProps) {
  return <div className={`mi-card-actions ${className}`} {...props} />;
}

export function CardHeader({ className = '', ...props }: RegionProps) {
  return <div className={`mi-card-header ${className}`} {...props} />;
}

export interface CardTitleProps extends ComponentPropsWithRef<'span'> {
  lines?: number;
  reserveLines?: boolean;
}
export function CardTitle({
  lines = 2, reserveLines = true, className = '', style, ...props
}: CardTitleProps) {
  return (
    <span
      className={`mi-card-title ${className}`}
      style={{ WebkitLineClamp: lines, minBlockSize: reserveLines ? `${lines}lh` : undefined, ...style }}
      {...props}
    />
  );
}

export interface CardDescriptionProps extends RegionProps {
  lines?: number;
}
export function CardDescription({ lines = 2, className = '', style, ...props }: CardDescriptionProps) {
  return <div className={`mi-card-description ${className}`} style={{ WebkitLineClamp: lines, ...style }} {...props} />;
}

export function CardMeta({ className = '', ...props }: RegionProps) {
  return <div className={`mi-card-meta ${className}`} {...props} />;
}

export function CardFooter({ className = '', ...props }: RegionProps) {
  return <div className={`mi-card-footer ${className}`} {...props} />;
}

export interface CardGridProps extends Omit<RegionProps, 'ref'> {
  columns?: 'auto' | number;
  minCardWidth?: number;
  maxColumns?: number;
  gap?: number;
}

export function CardGrid({
  columns = 'auto', minCardWidth = 304, maxColumns = 3, gap,
  className = '', style, ...props
}: CardGridProps) {
  const grid = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(1);
  const limit = Math.max(1, Math.floor(columns === 'auto' ? maxColumns : columns));
  const spacing = Math.max(0, gap ?? 16);

  useLayoutEffect(() => {
    const element = grid.current!;
    function fit(width: number) {
      const capacity = Math.floor((width + spacing) / (Math.max(1, minCardWidth) + spacing));
      setCount(Math.max(1, Math.min(limit, capacity)));
    }
    fit(element.clientWidth);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => fit(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [limit, minCardWidth, spacing]);

  return (
    <div
      ref={grid}
      className={`mi-card-grid ${className}`}
      style={{
        gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
        gap: gap === undefined && count === 1 ? 12 : spacing,
        ...style,
      }}
      {...props}
    />
  );
}
