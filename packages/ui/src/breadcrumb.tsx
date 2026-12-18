import { ChevronRight } from 'lucide-react';
import type { ComponentPropsWithRef } from 'react';

export type BreadcrumbItem = { label: string } & (
  | { href: string; onSelect?: never }
  | { href?: never; onSelect?: () => void }
);

export interface BreadcrumbProps extends Omit<ComponentPropsWithRef<'nav'>, 'children'> {
  /** Ordered from the root to the current location. */
  items: readonly BreadcrumbItem[];
}

export function Breadcrumb({ items, className = '', ...props }: BreadcrumbProps) {
  if (!items.length) return null;
  return (
    <nav aria-label="面包屑" className={`mi-breadcrumb ${className}`} {...props}>
      <ol>
        {items.map(({ label, href, onSelect }, index) => (
          <li key={index}>
            {index > 0 && <ChevronRight aria-hidden="true" />}
            {index === items.length - 1 ? <span aria-current="page" title={label}>{label}</span>
              : href !== undefined ? <a href={href} title={label}>{label}</a>
              : onSelect ? <button type="button" onClick={onSelect} title={label}>{label}</button>
              : <span title={label}>{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
