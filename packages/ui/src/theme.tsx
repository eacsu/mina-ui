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
  manualTheme: MinaTheme;
  setPreference: (value: ThemePreference) => void;
}

interface ThemeSelection {
  preference?: ThemePreference;
  lastManualTheme?: MinaTheme;
}
const ThemeContext = createContext<ThemeContextValue | null>(null);
const PortalContext = createContext<HTMLElement | null>(null);
const query = '(prefers-color-scheme: dark)';

function isManualTheme(value: string | null | undefined): value is MinaTheme {
  return value === 'vallum' || value === 'abyssus';
}

function readSelection(key?: string): ThemeSelection {
  if (!key || typeof window === 'undefined') return {};
  try {
    const value = window.localStorage.getItem(key);
    if (value === 'system' || isManualTheme(value)) return { preference: value };
    const lastManualTheme = value?.match(/^system:(vallum|abyssus)$/)?.[1];
    if (isManualTheme(lastManualTheme)) return { preference: 'system', lastManualTheme };
  } catch {
    // Storage may be unavailable in an embedded document.
  }
  return {};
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
    selection: readSelection(controlled === undefined ? storageKey : undefined),
  }));
  let selection = stored.selection;
  if (controlled === undefined && stored.key !== storageKey) {
    selection = readSelection(storageKey);
    setStored({ key: storageKey, selection });
  }
  const preference = controlled ?? selection.preference ?? defaultPreference;
  const [lastControlledTheme, setLastControlledTheme] = useState<MinaTheme | undefined>(
    controlled === 'system' ? undefined : controlled,
  );
  const [portal, setPortal] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (controlled && controlled !== 'system') setLastControlledTheme(controlled);
  }, [controlled]);

  useEffect(() => {
    if (!storageKey || controlled !== undefined) return;
    const sync = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) {
        setStored({ key: storageKey, selection: readSelection(storageKey) });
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
  const rememberedTheme = controlled === undefined ? selection.lastManualTheme : lastControlledTheme;
  const manualTheme = preference === 'system' ? rememberedTheme ?? theme : preference;
  const setPreference = useCallback(
    (value: ThemePreference) => {
      if (controlled === undefined) {
        const lastManualTheme = value === 'system' ? manualTheme : undefined;
        setStored({ key: storageKey, selection: { preference: value, lastManualTheme } });
        try {
          if (storageKey) window.localStorage.setItem(storageKey, lastManualTheme ? `system:${lastManualTheme}` : value);
        } catch {
          // Preserve the in-memory preference.
        }
      }
      onPreferenceChange?.(value);
    },
    [controlled, manualTheme, onPreferenceChange, storageKey],
  );

  return (
    <ThemeContext.Provider value={{ theme, preference, manualTheme, setPreference }}>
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
  system: { label: '跟随系统', icon: Monitor },
  vallum: { label: '浅色', icon: Sun },
  abyssus: { label: '深色', icon: Moon },
} as const;

export function ThemeToggle() {
  const { preference, manualTheme, setPreference } = useMinaTheme();
  const { label, icon: Icon } = preferenceControls[preference];
  const next = manualTheme === 'vallum' ? 'abyssus' : 'vallum';
  const followingSystem = preference === 'system';
  const systemAction = followingSystem ? `恢复${preferenceControls[manualTheme].label}` : '跟随系统';
  const toggleSystem = () => setPreference(followingSystem ? manualTheme : 'system');

  return (
    <IconButton
      label={`主题偏好：${label}。点击切换到${preferenceControls[next].label}，右键${systemAction}`}
      onClick={() => setPreference(next)}
      onContextMenu={(event) => {
        event.preventDefault();
        toggleSystem();
      }}
      onKeyDown={(event) => {
        if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
          event.preventDefault();
          if (!event.repeat) toggleSystem();
        }
      }}
      aria-keyshortcuts="ContextMenu Shift+F10"
    >
      <Icon aria-hidden="true" />
    </IconButton>
  );
}
