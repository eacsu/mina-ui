import { useEffect, useId, useImperativeHandle, useRef } from 'react';
import type { ComponentPropsWithRef, HTMLAttributes, ReactNode } from 'react';
import { Search } from 'lucide-react';

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: 'primary' | 'secondary' | 'ghost';
  selected?: boolean;
}
export function Button({
  variant = 'secondary',
  selected = false,
  type = 'button',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`mi-button mi-${variant} ${className}`}
      data-selected={selected ? '' : undefined}
      {...props}
    />
  );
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
export type InputProps = ComponentPropsWithRef<'input'> & {
  variant?: 'outlined' | 'underline';
  numberStyle?: 'native' | 'plain';
};
export function Input({
  className = '',
  variant = 'outlined',
  numberStyle = variant === 'underline' ? 'plain' : 'native',
  type,
  ref,
  ...props
}: InputProps) {
  const plainNumber = type === 'number' && numberStyle === 'plain';
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);

  useEffect(() => {
    const element = input.current;
    if (!element || !plainNumber) return;

    const stepOnWheel = (event: WheelEvent) => {
      if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        !element.matches(':focus') || element.matches(':disabled') || element.readOnly) return;

      event.preventDefault();
      if (element.step.toLowerCase() === 'any') return;

      const previous = element.value;
      if (event.deltaY < 0) element.stepUp();
      else element.stepDown();
      if (element.value !== previous) {
        element.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      }
    };

    element.addEventListener('wheel', stepOnWheel, { passive: false });
    return () => element.removeEventListener('wheel', stepOnWheel);
  }, [plainNumber]);

  const variantClass = variant === 'underline' ? ' mi-input-underline' : '';
  const numberClass = plainNumber ? ' mi-input-number' : '';
  return <input className={`mi-input${variantClass}${numberClass} ${className}`} {...props} type={type} ref={input} />;
}
export function SearchInput({ className = '', ...props }: ComponentPropsWithRef<'input'>) {
  return (
    <span className={'mi-search ' + className}>
      <Search aria-hidden="true" />
      <Input type="search" aria-label="搜索" {...props} />
    </span>
  );
}
export interface FieldControlProps {
  id: string;
  'aria-labelledby': string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

export interface FieldClassNames {
  label?: string;
  description?: string;
  error?: string;
}

export interface FieldProps {
  id?: string;
  className?: string;
  classNames?: FieldClassNames;
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  describedBy?: string;
  renderControl: (props: FieldControlProps) => ReactNode;
}

export function Field({
  id,
  className,
  classNames,
  label,
  description,
  error,
  describedBy,
  renderControl,
}: FieldProps) {
  const fallback = useId();
  const controlId = id ?? fallback;
  const labelId = `${controlId}-label`;
  const descriptionId = description ? `${controlId}-description` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const references = new Set(describedBy?.trim().split(/\s+/).filter(Boolean));
  if (descriptionId) references.add(descriptionId);
  if (errorId) references.add(errorId);

  return (
    <div className={className ? `mi-field ${className}` : 'mi-field'}>
      <label id={labelId} htmlFor={controlId} className={classNames?.label}>{label}</label>
      {renderControl({
        id: controlId,
        'aria-labelledby': labelId,
        'aria-describedby': references.size ? [...references].join(' ') : undefined,
        'aria-invalid': errorId ? true : undefined,
      })}
      {descriptionId && (
        <div id={descriptionId} className={`mi-field-description ${classNames?.description ?? ''}`}>
          {description}
        </div>
      )}
      {errorId && (
        <div id={errorId} className={`mi-field-error ${classNames?.error ?? ''}`} role="alert">
          {error}
        </div>
      )}
    </div>
  );
}

export type TextFieldProps = InputProps & Pick<FieldProps, 'label' | 'description' | 'error' | 'classNames'> & {
  fieldClassName?: string;
};

export function TextField({
  id,
  fieldClassName,
  classNames,
  label,
  description,
  error,
  'aria-describedby': describedBy,
  ...input
}: TextFieldProps) {
  return (
    <Field
      id={id}
      className={fieldClassName}
      classNames={classNames}
      label={label}
      description={description}
      error={error}
      describedBy={describedBy}
      renderControl={(control) => (
        <Input {...input} {...control}
          aria-labelledby={input['aria-labelledby'] ?? control['aria-labelledby']}
          aria-invalid={control['aria-invalid'] ?? input['aria-invalid']}
        />
      )}
    />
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
export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  outlined?: boolean;
}

export function Card({ outlined = false, className = '', ...props }: CardProps) {
  return <div className={`mi-card ${outlined ? 'mi-outlined' : ''} ${className}`} {...props} />;
}

export function CardAction({
  className = '',
  type = 'button',
  ...props
}: ComponentPropsWithRef<'button'>) {
  return <button type={type} className={`mi-card-action ${className}`} {...props} />;
}

export function CardActions({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`mi-card-actions ${className}`} {...props} />;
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
