import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { IconButton } from './primitives.js';

export type MinaTheme = 'vallum' | 'abyssus';
export type ThemePreference = 'system' | MinaTheme;

export interface ThemeProviderProps {
  children: ReactNode;
  preference?: ThemePreference;
  defaultPreference?: ThemePreference;
  onPreferenceChange?: (preference: ThemePreference) => void;
  storageKey?: string;
  className?: string;
}

interface ThemeContextValue {
  theme: MinaTheme;
  preference: ThemePreference;
  setPreference: (value: ThemePreference) => void;
}
const ThemeContext = createContext<ThemeContextValue | null>(null);
const PortalContext = createContext<HTMLElement | null>(null);
const query = '(prefers-color-scheme: dark)';

function readPreference(key?: string): ThemePreference | undefined {
  if (!key || typeof window === 'undefined') return;
  try {
    const value = window.localStorage.getItem(key);
    if (value === 'system' || value === 'vallum' || value === 'abyssus') return value;
  } catch {
    // Storage may be unavailable in an embedded document.
  }
}

function subscribeToSystem(update: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

function subscribeToFixedPreference() {
  return () => {};
}

function getSystemTheme(): MinaTheme {
  return window.matchMedia(query).matches ? 'abyssus' : 'vallum';
}

function getServerTheme(): MinaTheme {
  return 'vallum';
}

export function ThemeProvider({
  children,
  preference: controlled,
  defaultPreference = 'system',
  onPreferenceChange,
  storageKey,
  className = '',
}: ThemeProviderProps) {
  const [stored, setStored] = useState(() => ({
    key: storageKey,
    value: controlled === undefined ? readPreference(storageKey) : undefined,
  }));
  let choice = stored.value;
  if (controlled === undefined && stored.key !== storageKey) {
    choice = readPreference(storageKey);
    setStored({ key: storageKey, value: choice });
  }
  const preference = controlled ?? choice ?? defaultPreference;
  const [portal, setPortal] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!storageKey || controlled !== undefined) return;
    const sync = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) {
        setStored({ key: storageKey, value: readPreference(storageKey) });
      }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [controlled, storageKey]);

  const followingSystem = preference === 'system';
  const systemTheme = useSyncExternalStore(
    followingSystem ? subscribeToSystem : subscribeToFixedPreference,
    followingSystem ? getSystemTheme : getServerTheme,
    getServerTheme,
  );
  const theme = preference === 'system' ? systemTheme : preference;
  const setPreference = useCallback(
    (value: ThemePreference) => {
      if (controlled === undefined) {
        setStored({ key: storageKey, value });
        try {
          if (storageKey) window.localStorage.setItem(storageKey, value);
        } catch {
          // Preserve the in-memory preference.
        }
      }
      onPreferenceChange?.(value);
    },
    [controlled, onPreferenceChange, storageKey],
  );

  return (
    <ThemeContext.Provider value={{ theme, preference, setPreference }}>
      <PortalContext.Provider value={portal}>
        <div className={'mina-ui ' + className} data-theme={theme}>
          {children}
          <div className="mi-portals" ref={setPortal} />
        </div>
      </PortalContext.Provider>
    </ThemeContext.Provider>
  );
}

export function useMinaTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('Mina UI 主题组件需要放在 ThemeProvider 内');
  return context;
}

export function useThemePortal() {
  return useContext(PortalContext);
}

const preferenceControls = {
  system: { label: '跟随系统', next: 'vallum', icon: Monitor },
  vallum: { label: '浅色', next: 'abyssus', icon: Sun },
  abyssus: { label: '深色', next: 'system', icon: Moon },
} as const;

export function ThemeToggle() {
  const { preference, setPreference } = useMinaTheme();
  const { label, next, icon: Icon } = preferenceControls[preference];

  return (
    <IconButton
      label={`主题偏好：${label}，切换到${preferenceControls[next].label}`}
      onClick={() => setPreference(next)}
    >
      <Icon aria-hidden="true" />
    </IconButton>
  );
}
