import { useId } from 'react';
import type { ComponentPropsWithRef, HTMLAttributes, ReactNode } from 'react';
import { Search } from 'lucide-react';

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: 'primary' | 'secondary' | 'ghost';
}
export function Button({
  variant = 'secondary',
  type = 'button',
  className = '',
  ...props
}: ButtonProps) {
  return <button type={type} className={`mi-button mi-${variant} ${className}`} {...props} />;
}
export function IconButton({
  label,
  children,
  ...props
}: Omit<ButtonProps, 'aria-label'> & { label: string }) {
  return (
    <Button
      variant="ghost"
      {...props}
      className={`mi-icon ${props.className ?? ''}`}
      aria-label={label}
      title={label}
    >
      {children}
    </Button>
  );
}
export type InputProps = ComponentPropsWithRef<'input'>;
export function Input({ className = '', ...props }: InputProps) {
  return <input className={'mi-input ' + className} {...props} />;
}
export function SearchInput({ className = '', ...props }: InputProps) {
  return (
    <span className={'mi-search ' + className}>
      <Search aria-hidden="true" />
      <Input type="search" aria-label="搜索" {...props} />
    </span>
  );
}
export function Field({ label, ...props }: InputProps & { label: string }) {
  const fallback = useId();
  const id = props.id ?? fallback;
  return (
    <div className="mi-field">
      <label htmlFor={id}>{label}</label>
      <Input {...props} id={id} />
    </div>
  );
}
export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mi-group">
      <h3>{title}</h3>
      {children}
    </section>
  );
}
export function ObjectTitle({ title, meta }: { title: string; meta?: ReactNode }) {
  return (
    <span className="mi-object">
      <strong>{title}</strong>
      {meta && <small>{meta}</small>}
    </span>
  );
}
export function Toolbar({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="mi-toolbar">
      {children}
    </div>
  );
}
export function ListRow({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={'mi-row ' + className} {...props} />;
}
export interface CardProps {
  children: ReactNode;
  outlined?: boolean;
  onActivate?: () => void;
  label?: string;
  className?: string;
}
export function Card({ children, outlined = false, onActivate, label, className = '' }: CardProps) {
  const classes = `mi-card ${outlined ? 'mi-outlined' : ''} ${className}`;
  return onActivate ? (
    <button type="button" className={classes} aria-label={label} onClick={onActivate}>
      {children}
    </button>
  ) : (
    <div className={classes}>{children}</div>
  );
}
export function ScrollArea({
  label,
  className = '',
  ...props
}: HTMLAttributes<HTMLDivElement> & { label: string }) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={'mi-scroll ' + className}
      {...props}
    />
  );
}
