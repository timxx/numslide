import type { Size } from '../../core/types';
import { formatDuration } from '../../core/time';
import type { GameMode, SessionRecord } from '../../storage/records';
import { bestScore, bestTime } from '../../storage/records';
import type { Settings } from '../../storage/settings';
import './../styles/home.css';

interface HomeScreenProps {
  settings: Settings;
  sessions: readonly SessionRecord[];
  onStart: (mode: GameMode) => void;
  onOpen: (screen: 'records' | 'tutorial' | 'settings') => void;
  onChangeSize: (size: Size) => void;
}

const PREVIEW = [1, 2, 3, 4, 5, 6, 7, 8, 0];

export function HomeScreen({
  settings,
  sessions,
  onStart,
  onOpen,
  onChangeSize,
}: HomeScreenProps) {
  const best = bestScore(sessions, settings.size);
  const fastest = bestTime(sessions, settings.size);

  return (
    <div className="app home">
      <header className="home-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            华
          </span>
          <div className="brand-text">
            <h1>数字华容道</h1>
            <p>滑动方块 · 排好数字</p>
          </div>
        </div>
        <button className="icon-btn" type="button" aria-label="设置" onClick={() => onOpen('settings')}>
          ⚙
        </button>
      </header>

      <section className="hero card">
        <div className="hero-art" aria-hidden="true">
          <div className="hero-board">
            {PREVIEW.map((value) =>
              value === 0 ? (
                <span key="blank" className="blank" />
              ) : (
                <span key={value}>{value}</span>
              ),
            )}
          </div>
        </div>
        <div className="hero-copy">
          <span className="eyebrow">每天 5 分钟</span>
          <h2>
            把数字排整齐，
            <br />
            你能用多少步？
          </h2>
          <p>先看 6 关小教程，再挑战 5 道题，一步一步变高手。</p>
          <div className="hero-actions">
            <button className="btn btn-primary" type="button" onClick={() => onStart('challenge')}>
              开始闯关
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => onStart('practice')}>
              自由练习
            </button>
          </div>
        </div>
      </section>

      <section className="size-switch card">
        <div>
          <h3>选择棋盘</h3>
          <p>3 × 3 入门，4 × 4 进阶</p>
        </div>
        <div className="segmented" role="group" aria-label="棋盘大小">
          <button
            type="button"
            className={settings.size === 3 ? 'active' : ''}
            aria-pressed={settings.size === 3}
            onClick={() => onChangeSize(3)}
          >
            3 × 3
          </button>
          <button
            type="button"
            className={settings.size === 4 ? 'active' : ''}
            aria-pressed={settings.size === 4}
            onClick={() => onChangeSize(4)}
          >
            4 × 4
          </button>
        </div>
      </section>

      <section className="stat-row">
        <div className="stat">
          <span>最佳成绩</span>
          <strong>{best > 0 ? `${best} 分` : '—'}</strong>
        </div>
        <div className="stat">
          <span>最快完成</span>
          <strong>{fastest === null ? '—' : formatDuration(fastest)}</strong>
        </div>
        <div className="stat">
          <span>练习次数</span>
          <strong>{sessions.length}</strong>
        </div>
      </section>

      <nav className="menu-grid" aria-label="更多功能">
        <button className="menu" type="button" onClick={() => onOpen('tutorial')}>
          <span className="menu-icon" aria-hidden="true">
            📖
          </span>
          <b>新手上路</b>
          <small>6 关学会</small>
        </button>
        <button className="menu" type="button" onClick={() => onOpen('records')}>
          <span className="menu-icon" aria-hidden="true">
            🏆
          </span>
          <b>我的记录</b>
          <small>看看进步</small>
        </button>
        <button className="menu" type="button" onClick={() => onOpen('settings')}>
          <span className="menu-icon" aria-hidden="true">
            ⏱
          </span>
          <b>时间设置</b>
          <small>调整时限</small>
        </button>
      </nav>

      <footer className="home-foot">手机和电脑都能玩 · 打开同一个网址就行</footer>
    </div>
  );
}

export default HomeScreen;
