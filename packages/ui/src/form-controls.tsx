import { useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { ComponentPropsWithRef } from 'react';

export type CheckboxProps = Omit<ComponentPropsWithRef<'input'>, 'type'>;

export function Checkbox({ className = '', ...props }: CheckboxProps) {
  return <input {...props} type="checkbox" className={`mi-checkbox ${className}`} />;
}

export interface SliderProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'min' | 'max' | 'step' | 'value' | 'defaultValue'> {
  min?: number;
  max?: number;
  step?: number | 'any';
  value?: number;
  defaultValue?: number;
}

function updateSliderProgress(input: HTMLInputElement) {
  const min = Number(input.min);
  const max = Number(input.max);
  const ratio = max > min ? (input.valueAsNumber - min) / (max - min) : 0;
  const progress = Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) * 100 : 0;
  input.style.setProperty('--mi-slider-progress', `${progress}%`);
}

export function Slider({
  ref,
  className = '',
  min = 0,
  max = 100,
  step,
  value,
  defaultValue,
  form,
  onInput,
  ...props
}: SliderProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);

  useLayoutEffect(() => {
    if (input.current) updateSliderProgress(input.current);
  }, [min, max, step, value, defaultValue]);

  useEffect(() => {
    const element = input.current;
    const owner = element?.form;
    if (!element || !owner) return;

    let frame = 0;
    const syncAfterReset = () => {
      cancelAnimationFrame(frame);
      // The browser restores the range value after dispatching the reset event.
      frame = requestAnimationFrame(() => updateSliderProgress(element));
    };
    owner.addEventListener('reset', syncAfterReset);
    return () => {
      owner.removeEventListener('reset', syncAfterReset);
      cancelAnimationFrame(frame);
    };
  }, [form]);

  return (
    <input
      {...props}
      ref={input}
      type="range"
      className={`mi-slider ${className}`}
      min={min}
      max={max}
      step={step}
      value={value}
      defaultValue={defaultValue}
      form={form}
      onInput={(event) => {
        if (value === undefined) updateSliderProgress(event.currentTarget);
        onInput?.(event);
      }}
    />
  );
}
