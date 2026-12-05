import { useCallback, useEffect, useState } from 'react';
import { isGoalReached, moveByDirection, moveTile } from '../../core/board';
import { nextMove } from '../../core/path';
import type { Board, Direction } from '../../core/types';
import { TUTORIAL_LESSONS } from '../../core/tutorial';
import { GameBoard } from '../components/Board';
import { RubyText } from '../components/RubyText';
import { SpeakButton } from '../components/SpeakButton';
import { speak } from '../speech';
import './../styles/tutorial.css';

type Phase = 'idle' | 'demo' | 'try' | 'done';

interface TutorialScreenProps {
  onBack: () => void;
  onFinish: () => void;
}

const DEMO_DELAY = 620;

/** 朗读用的文字：去掉表情符号，避免读出一串奇怪的音。 */
function speakable(text: string): string {
  return text.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
}

export function TutorialScreen({ onBack, onFinish }: TutorialScreenProps) {
  const [lessonIndex, setLessonIndex] = useState(0);
  const lesson = TUTORIAL_LESSONS[lessonIndex];
  const [board, setBoard] = useState<Board>(lesson.board);
  const [phase, setPhase] = useState<Phase>('idle');
  const [demoStep, setDemoStep] = useState(0);
  const [steps, setSteps] = useState(0);
  const [hint, setHint] = useState<number | null>(null);
  const [speed, setSpeed] = useState(1);
  const [message, setMessage] = useState(lesson.tips[0]);
  const [completed, setCompleted] = useState<ReadonlySet<string>>(() => new Set());

  const narration = `${lesson.title}。${lesson.subtitle}。${lesson.tips.join('')}`;

  // 换一课时自动读一遍；点右上角的「朗读」可以再听一次。
  useEffect(() => {
    speak(narration);
  }, [narration]);

  useEffect(() => {
    setBoard(lesson.board);
    setPhase('idle');
    setDemoStep(0);
    setSteps(0);
    setHint(null);
    setMessage(lesson.tips[0]);
  }, [lesson]);

  const markCompleted = useCallback(() => {
    setCompleted((previous) => {
      const next = new Set(previous);
      next.add(lesson.id);
      return next;
    });
  }, [lesson.id]);

  useEffect(() => {
    if (phase !== 'demo') return;

    if (demoStep >= lesson.demoMoves.length) {
      setPhase('idle');
      setHint(null);
      setMessage('演示结束。点「我来试试」，自己走一遍吧。');
      speak('演示结束。点「我来试试」，自己走一遍吧。');
      return;
    }

    const tileIndex = lesson.demoMoves[demoStep];
    setHint(tileIndex);
    const timer = window.setTimeout(() => {
      setBoard((previous) => moveTile(previous, tileIndex) ?? previous);
      setDemoStep((step) => step + 1);
      setHint(null);
    }, DEMO_DELAY / speed);

    return () => window.clearTimeout(timer);
  }, [phase, demoStep, lesson, speed]);

  const applyMove = useCallback(
    (index: number) => {
      if (phase !== 'try') return;
      const next = moveTile(board, index);
      if (next === null) return;

      const nextSteps = steps + 1;
      setBoard(next);
      setSteps(nextSteps);
      setHint(null);

      const done =
        lesson.kind === 'intro'
          ? nextSteps >= (lesson.targetMoves ?? 1)
          : isGoalReached(next, lesson.goal);

      if (done) {
        setPhase('done');
        setMessage('完成啦！真棒 🎉');
        speak('完成啦！真棒。');
        markCompleted();
      }
    },
    [board, lesson, markCompleted, phase, steps],
  );

  const applyDirection = (direction: Direction) => {
    const result = moveByDirection(board, direction);
    if (result !== null) applyMove(result.tileIndex);
  };

  const sayMessage = (text: string) => {
    setMessage(text);
    speak(speakable(text));
  };

  const startDemo = () => {
    if (lesson.demoMoves.length === 0) return;
    setBoard(lesson.board);
    setSteps(0);
    setDemoStep(0);
    setHint(null);
    setPhase('demo');
    sayMessage('看好数字和空格，演示开始…');
  };

  const startTry = () => {
    setBoard(lesson.board);
    setSteps(0);
    setHint(null);
    setPhase('try');
    sayMessage('轮到你了，慢慢想，不着急。');
  };

  const requestHint = () => {
    if (phase !== 'try') return;
    if (lesson.kind === 'intro') {
      sayMessage('点任意一个挨着空格的数字都可以。');
      return;
    }
    setMessage('让我想想…');
    window.setTimeout(() => {
      const move = nextMove(board, lesson.goal);
      if (move === null) {
        sayMessage('已经完成啦。');
        return;
      }
      setHint(move);
      sayMessage('试试点这个数字。');
    }, 30);
  };

  const acknowledge = () => {
    markCompleted();
    setPhase('done');
    sayMessage('记住这个样子，我们就照着它来练习。');
  };

  const goNext = () => {
    if (lessonIndex < TUTORIAL_LESSONS.length - 1) {
      setLessonIndex((index) => index + 1);
    } else {
      onFinish();
    }
  };

  const goPrevious = () => {
    if (lessonIndex > 0) setLessonIndex((index) => index - 1);
  };

  const isLast = lessonIndex === TUTORIAL_LESSONS.length - 1;
  const demoing = phase === 'demo';

  return (
    <div className={`app tutorial${phase === 'done' ? ' is-done' : ''}`}>
      <header className="tutorial-top">
        <button className="icon-btn" type="button" aria-label="返回首页" onClick={onBack}>
          ←
        </button>
        <div>
          <strong>
            <RubyText text="新手上路" />
          </strong>
          <span>
            <RubyText text={`第 ${lessonIndex + 1} / ${TUTORIAL_LESSONS.length} 课`} />
          </span>
        </div>
        <SpeakButton text={narration} />
      </header>

      <div className="tutorial-progress" aria-label={`教程进度，共 ${TUTORIAL_LESSONS.length} 课`}>
        {TUTORIAL_LESSONS.map((item, index) => (
          <span
            key={item.id}
            className={[
              index === lessonIndex ? 'current' : '',
              completed.has(item.id) ? 'done' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          />
        ))}
      </div>

      <section className="card lesson-card">
        <div className="lesson-copy">
          <span className="lesson-index">
            <RubyText text={`第 ${lessonIndex + 1} 课`} />
          </span>
          <h1>
            <RubyText text={lesson.title} />
          </h1>
          <p className="lesson-sub">
            <RubyText text={lesson.subtitle} />
          </p>
          <ol className="lesson-tips">
            {lesson.tips.map((tip) => (
              <li key={tip}>
                <RubyText text={tip} />
              </li>
            ))}
          </ol>
        </div>

        <div className="lesson-stage">
          <GameBoard
            board={board}
            size={3}
            disabled={phase !== 'try'}
            hint={hint}
            onTileClick={applyMove}
            onDirection={applyDirection}
          />

          <div className={`lesson-status${phase === 'done' ? ' is-success' : ''}`} role="status">
            <span aria-hidden="true">{phase === 'done' ? '🎉' : '💡'}</span>
            <p>
              <RubyText text={message} />
            </p>
          </div>

          {phase === 'done' ? (
            <div className="lesson-actions">
              <button className="btn btn-primary" type="button" onClick={goNext}>
                <RubyText text={isLast ? '去闯关' : '下一课'} />
              </button>
              {lesson.kind === 'goal' && (
                <button className="btn btn-ghost" type="button" onClick={startTry}>
                  <RubyText text="再试一次" />
                </button>
              )}
            </div>
          ) : (
            <div className="lesson-actions">
              {lesson.kind === 'goal' && (
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={startDemo}
                  disabled={demoing}
                >
                  <RubyText text={demoing ? '演示中…' : '演示给我看'} />
                </button>
              )}
              {lesson.kind === 'show' ? (
                <button className="btn btn-primary" type="button" onClick={acknowledge}>
                  <RubyText text="我明白了" />
                </button>
              ) : (
                phase !== 'try' && (
                  <button
                    className={`btn ${lesson.kind === 'goal' ? 'btn-ghost' : 'btn-primary'}`}
                    type="button"
                    onClick={startTry}
                  >
                    <RubyText text="我来试试" />
                  </button>
                )
              )}
            </div>
          )}

          <div className="lesson-tools">
            {phase === 'try' && lesson.kind !== 'intro' && (
              <button type="button" onClick={requestHint}>
                <RubyText text="看一步提示" />
              </button>
            )}
            {demoing && (
              <button type="button" onClick={() => setSpeed((value) => (value === 1 ? 2 : 1))}>
                <RubyText text={speed === 1 ? '1× 慢放' : '2× 快放'} />
              </button>
            )}
            {(demoing || phase === 'try') && (
              <button type="button" onClick={startTry}>
                <RubyText text="重新开始" />
              </button>
            )}
            <span className="lesson-steps">
              <RubyText
                text={demoing ? `演示 ${demoStep}/${lesson.demoMoves.length}` : `已走 ${steps} 步`}
              />
            </span>
          </div>
        </div>
      </section>

      <nav className="tutorial-nav" aria-label="教程翻页">
        <button className="btn btn-ghost" type="button" disabled={lessonIndex === 0} onClick={goPrevious}>
          <RubyText text="上一课" />
        </button>
        <span>
          <RubyText text={`${completed.size} / ${TUTORIAL_LESSONS.length} 已学会`} />
        </span>
        <button
          className="btn btn-ghost"
          type="button"
          disabled={lessonIndex === TUTORIAL_LESSONS.length - 1}
          onClick={goNext}
        >
          <RubyText text="下一课" />
        </button>
      </nav>
    </div>
  );
}

export default TutorialScreen;
