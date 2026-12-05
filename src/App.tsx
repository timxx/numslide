import { useCallback, useEffect, useState } from 'react';
import { parseHash, toHash, type Route, type Screen } from './app/router';
import { HomeScreen } from './app/screens/HomeScreen';
import type { Size } from './core/types';
import { getBrowserStorage } from './storage/browser';
import { loadSessions, type GameMode, type SessionRecord } from './storage/records';
import { loadSettings, saveSettings, type Settings } from './storage/settings';

function Placeholder({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="app">
      <header className="home-header">
        <button className="icon-btn" type="button" aria-label="返回首页" onClick={onBack}>
          ←
        </button>
        <h1 style={{ fontSize: 18 }}>{title}</h1>
        <span style={{ width: 42 }} />
      </header>
      <section className="card" style={{ padding: 28, textAlign: 'center' }}>
        <p className="muted">这个页面正在制作中…</p>
      </section>
    </div>
  );
}

export default function App() {
  const [storage] = useState(getBrowserStorage);
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  const [settings, setSettings] = useState<Settings>(() => loadSettings(storage));
  const [sessions] = useState<SessionRecord[]>(() => loadSessions(storage));

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback(
    (screen: Screen, options: { mode?: GameMode; size?: Size } = {}) => {
      const hash = toHash(screen, options);
      if (window.location.hash === hash) setRoute(parseHash(hash));
      else window.location.hash = hash;
    },
    [],
  );

  const updateSettings = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(storage, next);
  };

  const start = (mode: GameMode) => navigate('play', { mode, size: settings.size });

  switch (route.screen) {
    case 'play':
      return (
        <Placeholder
          title={`${route.mode === 'challenge' ? '闯关' : '自由练习'} · ${route.size} × ${route.size}`}
          onBack={() => navigate('home')}
        />
      );
    case 'result':
      return <Placeholder title="本局结果" onBack={() => navigate('home')} />;
    case 'records':
      return <Placeholder title="我的记录" onBack={() => navigate('home')} />;
    case 'tutorial':
      return <Placeholder title="新手上路" onBack={() => navigate('home')} />;
    case 'settings':
      return <Placeholder title="设置" onBack={() => navigate('home')} />;
    default:
      return (
        <HomeScreen
          settings={settings}
          sessions={sessions}
          onStart={start}
          onOpen={(screen) => navigate(screen)}
          onChangeSize={(size) => updateSettings({ size })}
        />
      );
  }
}
