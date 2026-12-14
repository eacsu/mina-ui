import * as List from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import type { ComponentPropsWithRef } from 'react';
import type { Surface } from './overlays.js';
import { useThemePortal } from './theme.js';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

type TriggerProps = Pick<ComponentPropsWithRef<'button'>,
  'id' | 'ref' | 'aria-invalid' | 'aria-describedby' | 'className' | 'onBlur'>;

export type SelectProps = TriggerProps & Pick<List.SelectProps,
  'name' | 'form' | 'required' | 'disabled' | 'open' | 'defaultOpen' | 'onOpenChange' |
  'value' | 'defaultValue' | 'onValueChange'> & {
  options: readonly SelectOption[];
  placeholder?: string;
  surface?: Surface;
} & (
  | { label: string; 'aria-labelledby'?: string }
  | { label?: string; 'aria-labelledby': string }
);

export function Select({
  label, options, placeholder = '请选择', surface = 'glass', className = '',
  'aria-labelledby': labelledBy, 'aria-describedby': describedBy, 'aria-invalid': invalid,
  id, ref, onBlur, ...props
}: SelectProps) {
  const portal = useThemePortal();
  return (
    <List.Root {...props}>
      <List.Trigger ref={ref} className={'mi-select ' + className} id={id}
        aria-label={label} aria-labelledby={labelledBy} aria-describedby={describedBy}
        aria-invalid={invalid} onBlur={onBlur}>
        <List.Value placeholder={placeholder} />
        <List.Icon asChild><ChevronDown aria-hidden="true" /></List.Icon>
      </List.Trigger>
      {portal && (
        <List.Portal container={portal}>
          <List.Content className="mi-menu mi-overlay mi-select-panel" data-surface={surface}
            position="popper" sideOffset={6} align="start" collisionPadding={12}
            aria-label={label} aria-labelledby={labelledBy}>
            <List.ScrollUpButton className="mi-select-scroll"><ChevronUp /></List.ScrollUpButton>
            <List.Viewport>
              {options.map(({ label: text, value, disabled }) => (
                <List.Item key={value} value={value} disabled={disabled} className="mi-menu-item mi-option">
                  <List.ItemText>{text}</List.ItemText>
                  <List.ItemIndicator><Check aria-hidden="true" /></List.ItemIndicator>
                </List.Item>
              ))}
            </List.Viewport>
            <List.ScrollDownButton className="mi-select-scroll"><ChevronDown /></List.ScrollDownButton>
          </List.Content>
        </List.Portal>
      )}
    </List.Root>
  );
}
