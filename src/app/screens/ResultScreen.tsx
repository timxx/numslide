import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import type { GameMode, QuestionRecord, SessionRecord } from '../../storage/records';
import { formatDuration } from '../../core/time';
import { MiniBoard } from '../components/MiniBoard';
import { RubyText } from '../components/RubyText';
import { SpeakButton } from '../components/SpeakButton';
import { speak } from '../speech';
import './../styles/result.css';

interface ResultScreenProps {
  session: SessionRecord;
  onReplay: () => void;
  onHome: () => void;
  onTutorial: () => void;
  onOpenRecords: () => void;
}

type Tab = 'correct' | 'wrong';

function rating(score: number): { title: string; emoji: string } {
  if (score >= 90) return { title: '太棒了，满分小达人！', emoji: '🏆' };
  if (score >= 70) return { title: '很不错，继续加油！', emoji: '🎉' };
  if (score >= 50) return { title: '再练一练就更快啦', emoji: '💪' };
  return { title: '别急，慢慢来', emoji: '🌱' };
}

function modeLabel(mode: GameMode): string {
  return mode === 'challenge' ? '闯关模式' : '自由练习';
}

function QuestionCard({ record, index }: { record: QuestionRecord; index: number }) {
  const note = record.completed
    ? record.optimal !== null && record.steps > record.optimal
      ? `最少 ${record.optimal} 步可以完成，你用了 ${record.steps} 步。`
      : '路线非常漂亮！'
    : '时间到啦，这题下次再挑战一次。';

  return (
    <article className={`result-item${record.completed ? '' : ' is-wrong'}`}>
      <header className="result-item-head">
        <span className="q-no">
          <RubyText text={`第 ${index + 1} 题`} />
        </span>
        <span className={record.completed ? 'tag ok' : 'tag no'}>
          <RubyText text={record.completed ? '正确' : '未完成'} />
        </span>
      </header>
      <div className="result-item-body">
        <MiniBoard board={record.board} size={record.size} />
        <dl className="result-facts">
          <div>
            <dt>
              <RubyText text="用时" />
            </dt>
            <dd>{formatDuration(record.elapsedMs)}</dd>
          </div>
          <div>
            <dt>
              <RubyText text="步数" />
            </dt>
            <dd>{record.steps}</dd>
          </div>
          <div>
            <dt>
              <RubyText text="得分" />
            </dt>
            <dd className={record.completed ? 'score' : 'score zero'}>{record.score}</dd>
          </div>
        </dl>
      </div>
      <p className="result-note">
        <RubyText text={note} />
      </p>
    </article>
  );
}

export function ResultScreen({
  session,
  onReplay,
  onHome,
  onTutorial,
  onOpenRecords,
}: ResultScreenProps) {
  const correct = session.questions.filter((question) => question.completed).length;
  const wrong = session.questions.length - correct;
  const [tab, setTab] = useState<Tab>(wrong > 0 ? 'wrong' : 'correct');

  const list = session.questions
    .map((record, index) => ({ record, index }))
    .filter(({ record }) => (tab === 'correct' ? record.completed : !record.completed));

  const mood = rating(session.score);
  const totalSeconds = Math.round(session.totalMs / 1000);
  const summary = `总用时 ${formatDuration(session.totalMs)} · 共 ${session.totalSteps} 步 · 答对 ${correct}/${session.questions.length} 题`;
  const narration = `本局结果。得分 ${session.score} 分。${mood.title}${summary.replace(/·/g, '，')}。`;

  // 一出结果就读一遍，方便还认不全字的小朋友。
  useEffect(() => {
    speak(narration);
  }, [narration]);

  return (
    <div className="app result">
      <header className="result-top">
        <button className="icon-btn" type="button" aria-label="返回首页" onClick={onHome}>
          ←
        </button>
        <h1>
          <RubyText text="本局结果" />
        </h1>
        <button className="icon-btn" type="button" aria-label="查看记录" onClick={onOpenRecords}>
          🏆
        </button>
      </header>

      <section className="result-hero card">
        <div className="score-ring" style={{ '--pct': session.score } as CSSProperties}>
          <div className="score-ring-inner">
            <strong>{session.score}</strong>
            <span>
              <RubyText text="本局得分" />
            </span>
          </div>
        </div>
        <div className="result-summary">
          <span className="eyebrow">
            <RubyText
              text={`${modeLabel(session.mode)} · ${session.size} × ${session.size}`}
            />
          </span>
          <h2>
            <span aria-hidden="true">{mood.emoji}</span> <RubyText text={mood.title} />
          </h2>
          <p>
            <RubyText text={summary} />
          </p>
          <div className="result-chips">
            <span>
              <RubyText
                text={`平均每题 ${Math.round(totalSeconds / Math.max(1, session.questions.length))} 秒`}
              />
            </span>
            {correct === session.questions.length && session.questions.length > 0 && (
              <span className="chip-good">
                <RubyText text="全部完成" />
              </span>
            )}
            <SpeakButton text={narration} label="再读一遍" className="result-speak" />
          </div>
        </div>
      </section>

      <div className="result-tabs" role="tablist" aria-label="题目分类">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'correct'}
          className={tab === 'correct' ? 'active' : ''}
          onClick={() => setTab('correct')}
        >
          <RubyText text={`正确题目(${correct})`} />
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'wrong'}
          className={tab === 'wrong' ? 'active' : ''}
          onClick={() => setTab('wrong')}
        >
          <RubyText text={`错误题目(${wrong})`} />
        </button>
      </div>

      <div className="result-list">
        {list.length === 0 ? (
          <div className="result-empty card">
            <span aria-hidden="true">{tab === 'correct' ? '🌟' : '🎈'}</span>
            <p>
              <RubyText
                text={tab === 'correct' ? '还没有完成的题目，下一局加油！' : '这一局没有错题，太厉害了！'}
              />
            </p>
          </div>
        ) : (
          list.map(({ record, index }) => (
            <QuestionCard key={index} record={record} index={index} />
          ))
        )}
      </div>

      <div className="result-actions">
        <button className="btn btn-primary" type="button" onClick={onReplay}>
          <RubyText text="再来一局" />
        </button>
        <button className="btn btn-ghost" type="button" onClick={onTutorial}>
          <RubyText text="看教程" />
        </button>
        <button className="btn btn-ghost" type="button" onClick={onHome}>
          <RubyText text="返回首页" />
        </button>
      </div>
    </div>
  );
}

export default ResultScreen;
