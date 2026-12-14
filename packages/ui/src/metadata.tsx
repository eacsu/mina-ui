import { Children, useState, type ComponentPropsWithRef, type ReactNode } from 'react';

type SpanProps = Omit<ComponentPropsWithRef<'span'>, 'children'>;

export interface AvatarProps extends SpanProps {
  src?: string;
  alt?: string;
  name?: string;
  size?: number;
  fallback?: ReactNode;
}

// A new source gets independent loading state, even when switching back after an error.
function AvatarImage({ src, children }: { src: string; children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {!loaded && children}
      <img src={src} alt="" hidden={!loaded} onLoad={() => setLoaded(true)} onError={() => setLoaded(false)} />
    </>
  );
}

export function Avatar({
  src, name = '', alt = name, size = 24, fallback, className = '', style, ...props
}: AvatarProps) {
  const placeholder = fallback ?? Array.from(name.trim())[0]?.toUpperCase() ?? '?';
  return (
    <span
      className={`mi-avatar ${className}`}
      style={{ width: size, height: size, fontSize: size / 2, ...style }}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={!alt || undefined}
      {...props}
    >
      {src ? <AvatarImage key={src} src={src}>{placeholder}</AvatarImage> : placeholder}
    </span>
  );
}

export interface MetaListProps extends SpanProps {
  items: readonly ReactNode[];
  separator?: ReactNode;
}

export function MetaList({ items, separator = '·', className = '', ...props }: MetaListProps) {
  const visible = Children.toArray(items).filter((item) => typeof item !== 'string' || item.trim());
  if (!visible.length) return null;
  return (
    <span className={`mi-meta-list ${className}`} {...props}>
      {visible.map((item, index) => (
        <span key={index}>
          {index > 0 && <span aria-hidden="true" className="mi-meta-separator">{separator}</span>}
          {item}
        </span>
      ))}
    </span>
  );
}

export interface IconStatProps extends SpanProps {
  icon: ReactNode;
  label: string;
  value: string | number;
}

export function IconStat({ icon, label, value, className = '', ...props }: IconStatProps) {
  return (
    <span className={`mi-icon-stat ${className}`} role="img" aria-label={`${label} ${value}`} {...props}>
      {icon}
      {value}
    </span>
  );
}
