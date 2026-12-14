import { useEffect, useRef, useState, type PointerEvent } from 'react';

export type RangeValue = readonly [number, number];

export interface RangeSliderProps {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value?: RangeValue;
  defaultValue?: RangeValue;
  onValueChange?: (value: RangeValue) => void;
  formatValue?: (value: number) => string;
  disabled?: boolean;
  name?: string;
  className?: string;
}

export function RangeSlider({
  label, min = 0, max = 100, step = 1, value, defaultValue, onValueChange,
  formatValue = String, disabled = false, name, className = '',
}: RangeSliderProps) {
  const [local, setLocal] = useState<RangeValue>(defaultValue ?? [min, max]);
  const rail = useRef<HTMLDivElement>(null);
  const active = useRef<0 | 1 | null>(null);
  const grabOffset = useRef(0);
  const span = max - min;
  const locked = disabled || span <= 0 || step <= 0;

  function snap(n: number) {
    if (span <= 0 || step <= 0) return min;
    const ticks = Math.min(Math.round((n - min) / step), Math.floor(span / step + 1e-10));
    return Number((min + Math.max(0, ticks) * step).toPrecision(15));
  }
  const pair = value ?? local;
  const low = snap(Math.min(...pair));
  const high = snap(Math.max(...pair));
  const percent = (distance: number) => `${span > 0 ? (distance / span) * 100 : 0}%`;

  useEffect(() => {
    const form = rail.current?.querySelector('input')?.form;
    if (!form || value !== undefined) return;
    function reset() {
      setLocal(defaultValue ?? [min, max]);
    }
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [defaultValue, min, max, value]);

  function update(index: 0 | 1, n: number) {
    const next: RangeValue = index === 0 ? [Math.min(n, high), high] : [low, Math.max(n, low)];
    if (locked || (next[0] === low && next[1] === high)) return;
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    const track = rail.current!;
    const rect = track.getBoundingClientRect();
    if (locked || !rect.width) return;
    const x = track.matches(':dir(rtl)') ? rect.right - event.clientX : event.clientX - rect.left;
    const raw = min + (x / rect.width) * span;
    const start = event.type === 'pointerdown';
    if (start) {
      if (event.button !== 0 || !event.isPrimary) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      const nearest = raw <= (low + high) / 2 ? 0 : 1;
      const offset = raw - (nearest === 0 ? low : high);
      const grabbed = Math.abs(offset) * rect.width / span <= 6;
      grabOffset.current = grabbed ? offset : 0;
      active.current = grabbed && low === high ? null : nearest;
    } else if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
      return;
    }
    const next = snap(raw - grabOffset.current);
    if (start || active.current === null) {
      // Coincident thumbs separate in the direction of the first movement.
      if (active.current === null) {
        if (next === low) return;
        active.current = next < low ? 0 : 1;
      }
      track.querySelectorAll('input')[active.current].focus({ preventScroll: true });
    }
    update(active.current, next);
  }

  return (
    <div className={`mi-range ${className}`} role="group" aria-label={label} aria-disabled={locked || undefined}>
      <div className="mi-range-hit" onPointerDown={drag} onPointerMove={drag}>
        <div className="mi-range-rail" ref={rail}>
          <span className="mi-range-fill" style={{ insetInlineStart: percent(low - min), width: percent(high - low) }} />
          {([low, high] as const).map((n, i) => (
            <input
              key={i}
              type="range"
              name={name}
              aria-label={label + (i === 0 ? '下限' : '上限')}
              aria-valuetext={formatValue(n)}
              min={i === 0 ? min : low}
              max={i === 0 ? high : Math.max(min, max)}
              step={step}
              disabled={locked}
              value={n}
              style={{ insetInlineStart: percent(n - min) }}
              onChange={(event) => update(i === 0 ? 0 : 1, event.currentTarget.valueAsNumber)}
            />
          ))}
        </div>
      </div>
      <div className="mi-range-values" aria-hidden="true">
        <span>{formatValue(low)}</span>
        <span>{formatValue(high)}</span>
      </div>
    </div>
  );
}
