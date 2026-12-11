import { Moon, Sun, Check } from 'lucide-react';
import { ThemeProvider, useMinaTheme, type MinaTheme } from '@eacsu/mina-ui';

export function Mark() {
  return <span className="mina-logo" aria-hidden="true" />;
}
function Wave({ dark }: { dark: boolean }) {
  const paths = Array.from({ length: 48 }, (_, row) => {
    const depth = row / 47;
    const points = Array.from({ length: 135 }, (_, i) => {
      const u = i / 134;
      const x = -25 + 470 * u;
      const arch = dark
        ? Math.exp(-Math.pow((u - 0.61 + depth * 0.12) / 0.22, 2))
        : Math.exp(-Math.pow((u - 0.43 - depth * 0.16) / 0.24, 2));
      const y =
        110 +
        depth * 45 -
        arch * (84 - depth * 36) +
        Math.sin(u * 7 + depth * 2.7 + (dark ? 1 : -1)) * (13 + depth * 8);
      return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return <path key={row} d={points.join(' ')} />;
  });
  return (
    <svg
      className="wave"
      viewBox="0 0 420 170"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      {paths}
    </svg>
  );
}
export function ThemeSample({ value }: { value: MinaTheme }) {
  const { theme, setPreference } = useMinaTheme();
  const dark = value === 'abyssus';
  const name = dark ? '苍渊' : '白垣';
  return (
    <ThemeProvider preference={value} className="theme-sample">
      <button
        className="theme-choice"
        onClick={() => setPreference(value)}
        aria-label={'使用' + name + '主题'}
        aria-pressed={theme === value}
      >
        <span className="sample-name">
          {dark ? <Moon /> : <Sun />}
          <span>{name}</span>
          <small>{dark ? 'Abyssus' : 'Vallum'}</small>
        </span>
        <Wave dark={dark} />
        <span className="sample-bottom">
          <span className="sample-swatches" aria-hidden="true">
            {(dark
              ? ['abyss', 'nocturne', 'forged-blue', 'startrace', 'first-light', 'starleaf']
              : [
                  'pale-stone',
                  'ivory',
                  'patina-mist',
                  'verdigris-frost',
                  'rampart-shade',
                  'ink-bone',
                ]
            ).map((color) => (
              <i key={color} style={{ backgroundColor: `var(--mi-av-${color})` }} />
            ))}
          </span>
          {theme === value && (
            <span className="active-sample">
              <Check /> 当前主题
            </span>
          )}
        </span>
      </button>
    </ThemeProvider>
  );
}
