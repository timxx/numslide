import { useState } from 'react';
import type { Size } from '../../core/types';
import { formatDuration } from '../../core/time';
import { bestScore, bestTime, type SessionRecord } from '../../storage/records';
import { RubyText } from '../components/RubyText';
import { SpeakButton } from '../components/SpeakButton';
import './../styles/records.css';

type Filter = 'all' | Size;

interface RecordsScreenProps {
  sessions: readonly SessionRecord[];
  onBack: () => void;
  onStart: (size: Size) => void;
  onClear: () => void;
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  const clock = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  if (sameDay) return `今天 ${clock}`;
  return `${date.getMonth() + 1}月${date.getDate()}日 ${clock}`;
}

const RECORDS_INTRO = '我的记录。看看每一局的步数和用时。';

export function RecordsScreen({ sessions, onBack, onStart, onClear }: RecordsScreenProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const visible = sessions.filter((session) => filter === 'all' || session.size === filter);
  const best = filter === 'all' ? Math.max(bestScore(sessions, 3), bestScore(sessions, 4)) : bestScore(sessions, filter);
  const fastestTimes = [bestTime(sessions, 3), bestTime(sessions, 4)].filter(
    (value): value is number => value !== null,
  );
  const fastest =
    filter === 'all'
      ? fastestTimes.length > 0
        ? Math.min(...fastestTimes)
        : null
      : bestTime(sessions, filter);

  const totalSteps = visible.reduce((total, session) => total + session.totalSteps, 0);

  const clearAll = () => {
    if (window.confirm('清空所有练习记录？清空后无法恢复。')) onClear();
  };

  return (
    <div className="app records">
      <header className="records-top">
        <button className="icon-btn" type="button" aria-label="返回首页" onClick={onBack}>
          ←
        </button>
        <h1>
          <RubyText text="我的记录" />
        </h1>
        <SpeakButton text={RECORDS_INTRO} />
      </header>

      <div className="records-filter" role="group" aria-label="按棋盘筛选">
        {(['all', 3, 4] as const).map((value) => (
          <button
            key={String(value)}
            type="button"
            className={filter === value ? 'active' : ''}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {value === 'all' ? <RubyText text="全部" /> : `${value} × ${value}`}
          </button>
        ))}
      </div>

      <section className="records-stats">
        <div className="stat">
          <span>
            <RubyText text="最佳得分" />
          </span>
          <strong>{best > 0 ? best : '—'}</strong>
        </div>
        <div className="stat">
          <span>
            <RubyText text="最快完成" />
          </span>
          <strong>{fastest === null ? '—' : formatDuration(fastest)}</strong>
        </div>
        <div className="stat">
          <span>
            <RubyText text="累计步数" />
          </span>
          <strong>{totalSteps}</strong>
        </div>
      </section>

      {visible.length === 0 ? (
        <section className="card records-empty">
          <span aria-hidden="true">🌈</span>
          <h2>
            <RubyText text="还没有记录" />
          </h2>
          <p>
            <RubyText text="完成一局闯关，就能看到每次的步数和用时啦。" />
          </p>
          <div className="records-empty-actions">
            <button className="btn btn-primary" type="button" onClick={() => onStart(3)}>
              <RubyText text="玩 3 × 3" />
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => onStart(4)}>
              <RubyText text="玩 4 × 4" />
            </button>
          </div>
        </section>
      ) : (
        <div className="session-list">
          {visible.map((session) => {
            const correct = session.questions.filter((question) => question.completed).length;
            const open = openId === session.id;
            return (
              <article key={session.id} className={`session${open ? ' open' : ''}`}>
                <button
                  className="session-head"
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : session.id)}
                >
                  <div className="session-main">
                    <span className={`mode-tag ${session.mode}`}>
                      <RubyText text={session.mode === 'challenge' ? '闯关' : '练习'} />
                    </span>
                    <strong>
                      <RubyText text={formatDate(session.playedAt)} />
                    </strong>
                    <small>
                      <RubyText
                        text={`${session.size} × ${session.size} · ${session.questions.length} 题`}
                      />
                    </small>
                  </div>
                  <div className="session-score">
                    <strong>{session.score}</strong>
                    <span>
                      <RubyText text="分" />
                    </span>
                  </div>
                </button>

                <div className="session-meta">
                  <span>
                    <RubyText text={`用时 ${formatDuration(session.totalMs)}`} />
                  </span>
                  <span>
                    <RubyText text={`${session.totalSteps} 步`} />
                  </span>
                  <span>
                    <RubyText text={`答对 ${correct}/${session.questions.length}`} />
                  </span>
                </div>

                {open && (
                  <ul className="session-questions">
                    {session.questions.map((question, index) => (
                      <li key={index}>
                        <span>
                          <RubyText text={`第 ${index + 1} 题`} />
                        </span>
                        <span>
                          <RubyText text={formatDuration(question.elapsedMs)} />
                        </span>
                        <span>
                          <RubyText text={`${question.steps} 步`} />
                        </span>
                        <span className={question.completed ? 'ok' : 'no'}>
                          <RubyText
                            text={question.completed ? `${question.score} 分` : '未完成'}
                          />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      )}

      {visible.length > 0 && (
        <button className="records-clear" type="button" onClick={clearAll}>
          <RubyText text="清空所有记录" />
        </button>
      )}
    </div>
  );
}

export default RecordsScreen;
