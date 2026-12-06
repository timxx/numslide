import { useCallback, useEffect, useState } from 'react';
import { isGoalReached, moveByDirection, moveTile, sizeOf } from '../../core/board';
import { nextMove } from '../../core/path';
import type { Board, Direction } from '../../core/types';
import { TUTORIAL_LESSONS } from '../../core/tutorial';
import { GameBoard } from '../components/Board';
import { RubyText } from '../components/RubyText';
import { SpeakButton } from '../components/SpeakButton';
import './../styles/tutorial.css';

type Phase = 'idle' | 'demo' | 'try' | 'done';

interface TutorialScreenProps {
  onBack: () => void;
  onFinish: () => void;
}

/** 高亮停一会儿，让人看清这一步要点哪个数字。 */
const DEMO_HOLD = 820;
/** 走完再停一会儿，让人看清数字滑到哪了。 */
const DEMO_SETTLE = 320;

function openingMessage(kind: 'intro' | 'show' | 'goal', guided: boolean): string {
  if (kind === 'show') return '要点都在上面，看懂后点「我明白了」继续。';
  if (kind === 'intro') return '先点「我来试试」，再点空格旁边的数字。';
  return guided
    ? '点「演示给我看」先看一遍，或者点「跟我做」一步一步来。'
    : '点「演示给我看」先看一遍，或者直接「我来试试」。';
}

export function TutorialScreen({ onBack, onFinish }: TutorialScreenProps) {
  const [lessonIndex, setLessonIndex] = useState(0);
  const lesson = TUTORIAL_LESSONS[lessonIndex];
  const [board, setBoard] = useState<Board>(lesson.board);
  const [phase, setPhase] = useState<Phase>('idle');
  const [demoStep, setDemoStep] = useState(0);
  const [steps, setSteps] = useState(0);
  const [guideIndex, setGuideIndex] = useState<number | null>(null);
  const [hint, setHint] = useState<number | null>(null);
  const [speed, setSpeed] = useState(1);
  const [message, setMessage] = useState(() =>
    openingMessage(lesson.kind, Boolean(lesson.guide?.length)),
  );
  const [completed, setCompleted] = useState<ReadonlySet<string>>(() => new Set());

  const narration = `${lesson.title}。${lesson.subtitle}。${lesson.tips.join('')}`;

  useEffect(() => {
    setBoard(lesson.board);
    setPhase('idle');
    setDemoStep(0);
    setSteps(0);
    setGuideIndex(null);
    setHint(null);
    setMessage(openingMessage(lesson.kind, Boolean(lesson.guide?.length)));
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
      setMessage(
        lesson.guide
          ? '演示结束。点「跟我做」，一步一步来。'
          : '演示结束。点「我来试试」，自己走一遍吧。',
      );
      return;
    }

    const tileIndex = lesson.demoMoves[demoStep];
    setHint(tileIndex);
    let settleTimer = 0;
    const timer = window.setTimeout(() => {
      setBoard((previous) => moveTile(previous, tileIndex) ?? previous);
      setHint(null);
      settleTimer = window.setTimeout(() => setDemoStep((step) => step + 1), DEMO_SETTLE / speed);
    }, DEMO_HOLD / speed);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(settleTimer);
    };
  }, [phase, demoStep, lesson, speed]);

  const applyMove = useCallback(
    (index: number) => {
      if (phase !== 'try') return;

      if (guideIndex !== null) {
        const guideStep = lesson.guide?.[guideIndex];
        if (guideStep) {
          if (index !== guideStep.move) {
            setMessage(`这一步先点高亮的 ${board[guideStep.move]}。`);
            return;
          }

          const next = moveTile(board, index);
          if (next === null) return;

          const nextSteps = steps + 1;
          setBoard(next);
          setSteps(nextSteps);
          setHint(null);

          const nextGuideIndex = guideIndex + 1;
          if (lesson.guide && nextGuideIndex < lesson.guide.length) {
            const nextStep = lesson.guide[nextGuideIndex];
            setGuideIndex(nextGuideIndex);
            setHint(nextStep.move);
            setMessage(`第 ${nextGuideIndex + 1} 步：${nextStep.text}`);
            return;
          }

          setGuideIndex(null);
          if (isGoalReached(next, lesson.goal)) {
            setPhase('done');
            setMessage('完成啦！真棒 🎉');
            markCompleted();
          } else {
            setMessage('带练结束，接下来自己完成吧。');
          }
          return;
        }
      }

      const next = moveTile(board, index);
      if (next === null) {
        setMessage(
          lesson.kind === 'intro'
            ? '只能点挨着空格的数字。'
            : '这个数字现在动不了，它不挨着空格。',
        );
        return;
      }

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
        markCompleted();
      }
    },
    [board, guideIndex, lesson, markCompleted, phase, steps],
  );

  const applyDirection = (direction: Direction) => {
    const result = moveByDirection(board, direction);
    if (result !== null) applyMove(result.tileIndex);
  };

  const sayMessage = (text: string) => {
    setMessage(text);
  };

  const startDemo = () => {
    if (lesson.demoMoves.length === 0) return;
    setBoard(lesson.board);
    setSteps(0);
    setDemoStep(0);
    setGuideIndex(null);
    setHint(null);
    setPhase('demo');
    sayMessage('看好高亮的那个数字，演示开始…');
  };

  const startFree = () => {
    setBoard(lesson.board);
    setSteps(0);
    setGuideIndex(null);
    setHint(null);
    setPhase('try');
    sayMessage('轮到你了，慢慢想，不着急。');
  };

  const startGuided = () => {
    const firstStep = lesson.guide?.[0];
    if (!firstStep) {
      startFree();
      return;
    }

    setBoard(lesson.board);
    setSteps(0);
    setGuideIndex(0);
    setHint(firstStep.move);
    setPhase('try');
    sayMessage(`第 1 步：${firstStep.text}`);
  };

  const startTry = () => {
    if (lesson.guide?.length) startGuided();
    else startFree();
  };

  const restart = () => {
    if (phase === 'demo') startTry();
    else if (guideIndex !== null) startGuided();
    else startFree();
  };

  const requestHint = () => {
    if (phase !== 'try' || guideIndex !== null) return;
    if (lesson.kind === 'intro') {
      sayMessage('点任意一个挨着空格的数字都可以。');
      return;
    }
    // 4×4 全盘 BFS 会算不完，教程里只给方法和演示，不给最优步提示。
    if (sizeOf(lesson.board) !== 3) {
      sayMessage('4×4 按上面的方法自己试，提示只在 3×3 有。');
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
    setGuideIndex(null);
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
  const guiding = phase === 'try' && guideIndex !== null;
  const guideLength = lesson.guide?.length ?? 0;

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
            title={item.title}
            aria-current={index === lessonIndex ? 'step' : undefined}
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
          <div className="lesson-badges">
            <span className="lesson-index">
              <RubyText text={`第 ${lessonIndex + 1} 课`} />
            </span>
            <span className="lesson-part">
              <RubyText text={lesson.part} />
            </span>
            <span className="lesson-technique">
              <RubyText text={`技巧 · ${lesson.technique}`} />
            </span>
          </div>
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
            size={sizeOf(lesson.board)}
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
            {phase !== 'done' && <SpeakButton text={message} label="听一步" className="speak-inline" />}
          </div>

          {phase === 'done' ? (
            <div className="lesson-actions">
              <button className="btn btn-primary" type="button" onClick={goNext}>
                <RubyText text={isLast ? '去闯关' : '下一课'} />
              </button>
              {lesson.kind === 'goal' && (
                <button className="btn btn-ghost" type="button" onClick={startFree}>
                  <RubyText text={lesson.guide ? '自己再试' : '再试一次'} />
                </button>
              )}
            </div>
          ) : phase !== 'try' ? (
            <div className="lesson-actions">
              {lesson.kind === 'show' ? (
                <button className="btn btn-primary" type="button" onClick={acknowledge}>
                  <RubyText text="我明白了" />
                </button>
              ) : (
                <>
                  {lesson.kind === 'goal' && (
                    <button
                      className={`btn ${lesson.guide ? 'btn-ghost' : 'btn-primary'}`}
                      type="button"
                      onClick={startDemo}
                      disabled={demoing}
                    >
                      <RubyText text={demoing ? '演示中…' : '演示给我看'} />
                    </button>
                  )}
                  {!demoing && (
                    <button
                      className={`btn ${
                        lesson.kind === 'goal' && !lesson.guide ? 'btn-ghost' : 'btn-primary'
                      }`}
                      type="button"
                      onClick={startTry}
                    >
                      <RubyText text={lesson.guide ? '跟我做' : '我来试试'} />
                    </button>
                  )}
                </>
              )}
            </div>
          ) : null}

          <div className="lesson-tools">
            {phase === 'idle' && lesson.guide && (
              <button type="button" onClick={startFree}>
                <RubyText text="自己试" />
              </button>
            )}
            {phase === 'try' &&
              guideIndex === null &&
              lesson.kind !== 'intro' &&
              sizeOf(lesson.board) === 3 && (
                <button type="button" onClick={requestHint}>
                  <RubyText text="看一步提示" />
                </button>
              )}
            {demoing && (
              <button
                type="button"
                aria-label={speed === 1 ? '演示快一点' : '演示慢一点'}
                onClick={() => setSpeed((value) => (value === 1 ? 2 : 1))}
              >
                <RubyText text={speed === 1 ? '快一点' : '慢一点'} />
              </button>
            )}
            {guiding && (
              <button type="button" onClick={startFree}>
                <RubyText text="自己试" />
              </button>
            )}
            {(demoing || phase === 'try') && (
              <button type="button" onClick={restart}>
                <RubyText text="重新开始" />
              </button>
            )}
            <span className="lesson-steps">
              <RubyText
                text={
                  demoing
                    ? `演示 ${demoStep}/${lesson.demoMoves.length}`
                    : guiding && guideIndex !== null
                      ? `第 ${guideIndex + 1}/${guideLength} 步`
                      : `已走 ${steps} 步`
                }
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
