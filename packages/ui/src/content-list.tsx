import { ArrowUpRight } from 'lucide-react';
import type { ComponentPropsWithRef, MouseEventHandler, ReactNode } from 'react';
import { CardAction, CardActions } from './cards.js';

export type ContentListProps = ComponentPropsWithRef<'ul'> & {
  density?: 'compact' | 'comfortable';
};

export function ContentList({ density = 'compact', className = '', ...props }: ContentListProps) {
  return <ul role="list" data-density={density} className={`mi-content-list ${className}`} {...props} />;
}

export type ContentListItemProps = Omit<ComponentPropsWithRef<'li'>, 'children' | 'onClick' | 'title'> & {
  category?: ReactNode;
  meta?: ReactNode;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
} & (
  | { href: string; external?: boolean; onClick?: never }
  | { href?: never; external?: never; onClick?: MouseEventHandler<HTMLButtonElement> }
);

export function ContentListItem({
  category, meta, title, description, actions, href, external, onClick, className = '', ...props
}: ContentListItemProps) {
  const caption = <span className="mi-content-title">
    {title}{external && <ArrowUpRight aria-label="在新窗口打开" />}
  </span>;
  return (
    <li className={`mi-content-item ${className}`} {...props}>
      {(category != null || meta != null) && <div className="mi-content-meta">
        {category != null && <span>{category}</span>}
        {meta != null && <span className="mi-content-note">{meta}</span>}
      </div>}
      <div className="mi-content-body">
        {href !== undefined
          ? <CardAction href={href} target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}>{caption}</CardAction>
          : onClick ? <CardAction onClick={onClick}>{caption}</CardAction> : caption}
        {description != null && <div className="mi-content-description">{description}</div>}
      </div>
      {actions != null && <CardActions>{actions}</CardActions>}
    </li>
  );
}
