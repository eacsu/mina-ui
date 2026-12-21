import { StrictMode, useEffect, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, ToastProvider, TopBar } from '@eacsu/mina-ui';
import '@eacsu/mina-ui/styles.css';
import { Mark } from './identity';
import { Catalog, catalogSections, defaultEntry } from './catalog';
import { Workbench } from './workbench';
import './showcase.css';

const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
if (favicon) {
  const lightIcon = favicon.href;
  const darkIcon = new URL('favicon-dark.svg', lightIcon).href;
  const darkPreference = window.matchMedia('(prefers-color-scheme: dark)');
  const updateFavicon = () => {
    favicon.href = darkPreference.matches ? darkIcon : lightIcon;
  };
  updateFavicon();
  darkPreference.addEventListener('change', updateFavicon);
}

const watchRoute = (fn: () => void) => {
  window.addEventListener('hashchange', fn);
  return () => window.removeEventListener('hashchange', fn);
};
function App() {
  const legacy = location.hash === '#components/analysis';
  useEffect(() => {
    if (legacy) location.replace('#components/event-log');
  }, [legacy]);
  const hash = useSyncExternalStore(watchRoute, () => window.location.hash);
  const workspace = hash === '#workbench';
  const slug = hash.split('/')[1] ?? defaultEntry;
  return (
    <ThemeProvider storageKey="mina-ui:theme" className="showcase">
      <TopBar
        sticky
        brand={
          <a href="#components/themes">
            <Mark />
            Mina UI
          </a>
        }
        sections={catalogSections(workspace ? undefined : slug, hash === '#components/topbar/prominent')}
        links={[{ label: '工作台示例', href: '#workbench', current: workspace }]}
      />
      {workspace ? (
        <ToastProvider><Workbench /></ToastProvider>
      ) : (
        <Catalog slug={slug} />
      )}
    </ThemeProvider>
  );
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
