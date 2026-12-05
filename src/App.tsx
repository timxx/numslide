import { useCallback, useEffect, useState } from 'react';
import { parseHash, toHash, type Route, type Screen } from './app/router';
import { GameScreen } from './app/screens/GameScreen';
import { HomeScreen } from './app/screens/HomeScreen';
import { RecordsScreen } from './app/screens/RecordsScreen';
import { ResultScreen } from './app/screens/ResultScreen';
import { SettingsScreen } from './app/screens/SettingsScreen';
import { TutorialScreen } from './app/screens/TutorialScreen';
import type { Size } from './core/types';
import { getBrowserStorage } from './storage/browser';
import {
  addSession,
  clearSessions,
  loadSessions,
  type GameMode,
  type SessionRecord,
} from './storage/records';
import { loadSettings, saveSettings, type Settings } from './storage/settings';
import { setVoiceEnabled, stopSpeech } from './app/speech';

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
  const [sessions, setSessions] = useState<SessionRecord[]>(() => loadSessions(storage));
  const [lastSession, setLastSession] = useState<SessionRecord | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      stopSpeech();
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.pinyin = settings.pinyin ? 'on' : 'off';
  }, [settings.pinyin]);

  useEffect(() => {
    setVoiceEnabled(settings.voice);
  }, [settings.voice]);

  const navigate = useCallback(
    (screen: Screen, options: { mode?: GameMode; size?: Size } = {}) => {
      const hash = toHash(screen, options);
      if (window.location.hash === hash) setRoute(parseHash(hash));
      else window.location.hash = hash;
    },
    [],
  );

  const goHome = useCallback(() => navigate('home'), [navigate]);

  const updateSettings = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(storage, next);
  };

  const saveSession = useCallback(
    (session: SessionRecord) => {
      addSession(storage, session);
      setSessions(loadSessions(storage));
    },
    [storage],
  );

  const finishSession = useCallback(
    (session: SessionRecord) => {
      saveSession(session);
      setLastSession(session);
      navigate('result');
    },
    [navigate, saveSession],
  );

  const clearRecords = useCallback(() => {
    clearSessions(storage);
    setSessions([]);
    setLastSession(null);
  }, [storage]);

  const start = (mode: GameMode) => navigate('play', { mode, size: settings.size });
  const startWithSize = (size: Size) => {
    updateSettings({ size });
    navigate('play', { mode: 'challenge', size });
  };
  const resultSession = lastSession ?? sessions[0] ?? null;

  switch (route.screen) {
    case 'play':
      return (
        <GameScreen
          mode={route.mode}
          size={route.size}
          settings={settings}
          onFinish={finishSession}
          onSave={saveSession}
          onExit={goHome}
        />
      );
    case 'result':
      return resultSession === null ? (
        <Placeholder title="本局结果" onBack={goHome} />
      ) : (
        <ResultScreen
          session={resultSession}
          onReplay={() =>
            navigate('play', { mode: resultSession.mode, size: resultSession.size })
          }
          onHome={goHome}
          onTutorial={() => navigate('tutorial')}
          onOpenRecords={() => navigate('records')}
        />
      );
    case 'records':
      return (
        <RecordsScreen
          sessions={sessions}
          onBack={goHome}
          onStart={startWithSize}
          onClear={clearRecords}
        />
      );
    case 'tutorial':
      return <TutorialScreen onBack={goHome} onFinish={() => startWithSize(3)} />;
    case 'settings':
      return (
        <SettingsScreen
          settings={settings}
          onChange={updateSettings}
          onBack={goHome}
          onClearRecords={clearRecords}
        />
      );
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
