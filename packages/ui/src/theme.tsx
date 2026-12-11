import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Moon, Sun } from 'lucide-react';

export type MinaTheme = 'vallum' | 'abyssus';
export interface ThemeProviderProps {
  children: ReactNode;
  theme?: MinaTheme;
  onThemeChange?: (value: MinaTheme) => void;
  storageKey?: string;
  className?: string;
}
interface ThemeContextValue {
  theme: MinaTheme;
  setTheme: (value: MinaTheme) => void;
  portal: HTMLElement | null;
}
const ThemeContext = createContext<ThemeContextValue | null>(null);
const query = '(prefers-color-scheme: dark)';

function readChoice(key?: string): MinaTheme | undefined {
  try {
    const value = key && window.localStorage.getItem(key);
    if (value === 'vallum' || value === 'abyssus') return value;
  } catch {
    /* Storage can be unavailable in an embedded document. */
  }
}

export function ThemeProvider({
  children,
  theme: controlled,
  onThemeChange,
  storageKey,
  className = '',
}: ThemeProviderProps) {
  const [choice, setChoice] = useState<MinaTheme | undefined>(() => readChoice(storageKey));
  const [systemDark, setSystemDark] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );
  const [portal, setPortal] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setSystemDark(media.matches);
    const sync = (e: StorageEvent) => {
      if (storageKey && (e.key === storageKey || e.key === null)) setChoice(readChoice(storageKey));
    };
    update();
    media.addEventListener('change', update);
    window.addEventListener('storage', sync);
    return () => {
      media.removeEventListener('change', update);
      window.removeEventListener('storage', sync);
    };
  }, [storageKey]);
  const theme = controlled ?? choice ?? (systemDark ? 'abyssus' : 'vallum');
  const setTheme = useCallback(
    (value: MinaTheme) => {
      if (controlled === undefined) {
        setChoice(value);
        try {
          if (storageKey) window.localStorage.setItem(storageKey, value);
        } catch {
          /* Keep the in-memory selection. */
        }
      }
      onThemeChange?.(value);
    },
    [controlled, onThemeChange, storageKey],
  );
  return (
    <ThemeContext.Provider value={{ theme, setTheme, portal }}>
      <div className={'mina-ui ' + className} data-theme={theme}>
        {children}
        <div className="mi-portals" ref={setPortal} />
      </div>
    </ThemeContext.Provider>
  );
}
export function useMinaTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('Mina UI 主题组件需要放在 ThemeProvider 内');
  return context;
}
export function ThemeToggle() {
  const { theme, setTheme } = useMinaTheme();
  const dark = theme === 'abyssus';
  const label = dark ? '切换到浅色' : '切换到深色';
  return (
    <button
      type="button"
      className="mi-button mi-ghost mi-icon"
      aria-label={label}
      title={label}
      onClick={() => setTheme(dark ? 'vallum' : 'abyssus')}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}
