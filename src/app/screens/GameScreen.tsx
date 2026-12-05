import { useCallback, useEffect, useReducer, useRef } from 'react';
import { isSolved, moveByDirection, moveTile } from '../../core/board';
import { generate3x3, generate4x4 } from '../../core/generate';
import { nextMove } from '../../core/path';
import { computeScore } from '../../core/scoring';
import { formatCountdown, formatDuration } from '../../core/time';
import { SOLVED_3_GOAL } from '../../core/tutorial-specs';
import type { Board, Direction, Size } from '../../core/types';
import type { GameMode, QuestionRecord, SessionRecord } from '../../storage/records';
import type { Settings } from '../../storage/settings';
import { GameBoard } from '../components/Board';
import { RubyText } from '../components/RubyText';
import { speak } from '../speech';
import './../styles/game.css';

const PREP_MS = 3000;

interface QuestionPlan {
  board: Board;
  optimal: number | null;
}

interface GameState {
  mode: GameMode;
  size: Size;
  limitMs: number;
  enforceLimit: boolean;
  plans: QuestionPlan[];
  index: number;
  board: Board;
  startBoard: Board;
  steps: number;
  moves: number[];
  records: QuestionRecord[];
  elapsedMs: number;
  phase: 'prep' | 'playing' | 'paused' | 'done';
  prepUntil: number;
  runningSince: number | null;
  lastCompleted: boolean;
  hint: number | null;
  notice: string;
}

interface GameScreenProps {
  mode: GameMode;
  size: Size;
  settings: Settings;
  onFinish: (session: SessionRecord) => void;
  onSave: (session: SessionRecord) => void;
  onExit: () => void;
}

function createPlans(mode: GameMode, size: Size): QuestionPlan[] {
  if (mode === 'practice') {
    if (size === 3) {
      const plan = generate3x3(2);
      return [{ board: plan.board, optimal: plan.optimal }];
    }
    const plan = generate4x4(2);
    return [{ board: plan.board, optimal: plan.optimal }];
  }

  const plans: QuestionPlan[] = [];
  const used = new Set<string>();
  for (let index = 0; index < 5; index += 1) {
    if (size === 3) {
      const plan = generate3x3(index, Math.random, used);
      used.add(plan.board.join('-'));
      plans.push({ board: plan.board, optimal: plan.optimal });
    } else {
      const plan = generate4x4(index);
      plans.push({ board: plan.board, optimal: plan.optimal });
    }
  }
  return plans;
}

function createState(mode: GameMode, size: Size, settings: Settings): GameState {
  const plans = createPlans(mode, size);
  const state: GameState = {
    mode,
    size,
    limitMs: (size === 3 ? settings.limit3 : settings.limit4) * 1000,
    enforceLimit: mode === 'challenge',
    plans,
    index: 0,
    board: plans[0].board,
    startBoard: plans[0].board,
    steps: 0,
    moves: [],
    records: [],
    elapsedMs: 0,
    phase: 'prep',
    prepUntil: performance.now() + PREP_MS,
    runningSince: null,
    lastCompleted: false,
    hint: null,
    notice: '',
  };
  return state;
}

function elapsedOf(state: GameState): number {
  return state.elapsedMs + (state.runningSince === null ? 0 : performance.now() - state.runningSince);
}

function createId(): string {
  const uuid = globalThis.crypto?.randomUUID?.();
  return uuid ?? `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function buildSession(state: GameState): SessionRecord {
  const questions = [...state.records];
  return {
    id: createId(),
    playedAt: Date.now(),
    mode: state.mode,
    size: state.size,
    score: questions.reduce((total, question) => total + question.score, 0),
    totalSteps: questions.reduce((total, question) => total + question.steps, 0),
    totalMs: questions.reduce((total, question) => total + question.elapsedMs, 0),
    questions,
  };
}

export function GameScreen({
  mode,
  size,
  settings,
  onFinish,
  onSave,
  onExit,
}: GameScreenProps) {
  const stateRef = useRef<GameState | null>(null);
  if (stateRef.current === null) stateRef.current = createState(mode, size, settings);

  const [, bump] = useReducer((value: number) => value + 1, 0);

  const finishQuestion = useCallback((completed: boolean) => {
    const state = stateRef.current!;
    if (state.phase !== 'playing') return;

    const raw = elapsedOf(state);
    const timedOut = state.enforceLimit && raw >= state.limitMs;
    const passed = completed && !timedOut;
    const elapsedMs = state.enforceLimit ? Math.min(raw, state.limitMs) : raw;

    state.elapsedMs = elapsedMs;
    state.runningSince = null;
    state.phase = 'done';
    state.lastCompleted = passed;
    state.records.push({
      size: state.size,
      steps: state.steps,
      elapsedMs,
      optimal: state.plans[state.index].optimal,
      completed: passed,
      score: computeScore({
        completed: passed,
        size: state.size,
        steps: state.steps,
        optimal: state.plans[state.index].optimal,
        elapsedMs,
        limitMs: state.limitMs,
      }),
      board: state.startBoard,
      moves: [...state.moves],
    });
    speak(passed ? `太棒了，完成！用了 ${state.steps} 步。` : '时间到了，这题没有完成。');
    bump();
  }, []);

  const applyBoard = useCallback(
    (next: Board, tileIndex: number) => {
      const state = stateRef.current!;
      state.board = next;
      state.steps += 1;
      state.moves.push(tileIndex);
      state.hint = null;
      state.notice = '';
      if (isSolved(next)) {
        finishQuestion(true);
        return;
      }
      bump();
    },
    [finishQuestion],
  );

  const handleTile = useCallback(
    (tileIndex: number) => {
      const state = stateRef.current!;
      if (state.phase !== 'playing') return;
      const next = moveTile(state.board, tileIndex);
      if (next === null) return;
      applyBoard(next, tileIndex);
    },
    [applyBoard],
  );

  const handleDirection = useCallback(
    (direction: Direction) => {
      const state = stateRef.current!;
      if (state.phase !== 'playing') return;
      const moved = moveByDirection(state.board, direction);
      if (moved === null) return;
      applyBoard(moved.board, moved.tileIndex);
    },
    [applyBoard],
  );

  const togglePause = useCallback(() => {
    const state = stateRef.current!;
    if (state.phase === 'playing') {
      state.elapsedMs = elapsedOf(state);
      state.runningSince = null;
      state.phase = 'paused';
    } else if (state.phase === 'paused') {
      state.runningSince = performance.now();
      state.phase = 'playing';
    }
    bump();
  }, []);

  const nextQuestion = useCallback(() => {
    const state = stateRef.current!;
    if (state.index + 1 < state.plans.length) {
      const nextIndex = state.index + 1;
      state.index = nextIndex;
      state.board = state.plans[nextIndex].board;
      state.startBoard = state.plans[nextIndex].board;
      state.steps = 0;
      state.moves = [];
      state.elapsedMs = 0;
      state.runningSince = null;
      state.phase = 'prep';
      state.prepUntil = performance.now() + PREP_MS;
      state.hint = null;
      state.notice = '';
      speak(`第 ${nextIndex + 1} 题，准备好了吗？`);
      bump();
      return;
    }
    onFinish(buildSession(state));
  }, [onFinish]);

  const requestHint = useCallback(() => {
    const state = stateRef.current!;
    if (state.phase !== 'playing') return;
    if (state.size !== 3) {
      state.notice = '4×4 先自己试试：先把第一行排好，再排第一列。';
      speak(state.notice);
      bump();
      return;
    }
    const move = nextMove(state.board, SOLVED_3_GOAL);
    state.hint = move;
    state.notice = move === null ? '已经排好啦！' : '点一下蓝框里的数字试试。';
    speak(state.notice);
    bump();
  }, []);

  const restartPractice = useCallback(() => {
    const state = stateRef.current!;
    state.board = state.startBoard;
    state.steps = 0;
    state.moves = [];
    state.elapsedMs = 0;
    state.runningSince = performance.now();
    state.phase = 'playing';
    state.hint = null;
    state.notice = '重新开始了，慢慢来。';
    speak(state.notice);
    bump();
  }, []);

  const practiceAgain = useCallback(() => {
    const state = stateRef.current!;
    if (state.records.length > 0) onSave(buildSession(state));
    stateRef.current = createState('practice', size, settings);
    speak('新的一题，准备好了吗？');
    bump();
  }, [onSave, size, settings]);

  const finishPractice = useCallback(() => {
    onFinish(buildSession(stateRef.current!));
  }, [onFinish]);

  const exit = useCallback(() => {
    const state = stateRef.current!;
    if (state.phase === 'prep' || state.phase === 'playing' || state.phase === 'paused') {
      if (!window.confirm('退出本局？本局成绩不会保存。')) return;
    }
    onExit();
  }, [onExit]);

  // 第一题开场只播一次（StrictMode 下 createState 会被调用两次，所以放在 effect 里）。
  useEffect(() => {
    speak('第 1 题，准备好了吗？');
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const state = stateRef.current!;
      if (state.phase === 'prep') {
        if (performance.now() >= state.prepUntil) {
          state.phase = 'playing';
          state.runningSince = performance.now();
        }
        bump();
      } else if (state.phase === 'playing') {
        const elapsed = elapsedOf(state);
        if (state.enforceLimit && elapsed >= state.limitMs) {
          finishQuestion(false);
          return;
        }
        bump();
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [finishQuestion]);

  useEffect(() => {
    const keyMap: Record<string, Direction> = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down',
      a: 'left',
      d: 'right',
      w: 'up',
      s: 'down',
      A: 'left',
      D: 'right',
      W: 'up',
      S: 'down',
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const direction = keyMap[event.key];
      if (direction === undefined) return;
      event.preventDefault();
      handleDirection(direction);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDirection]);

  const state = stateRef.current!;
  const elapsed = elapsedOf(state);
  const remaining = Math.max(0, state.limitMs - elapsed);
  const questionNo = state.index + 1;
  const total = state.plans.length;
  const isChallenge = mode === 'challenge';
  const warning = isChallenge && remaining <= 20_000;
  const progress = isChallenge ? Math.min(1, elapsed / state.limitMs) : 0;
  const prepCount = Math.max(1, Math.ceil((state.prepUntil - performance.now()) / 1000));
  const record = state.records[state.records.length - 1];
  const tip = state.notice || '点击空格旁边的方块，也可以滑动或按方向键';

  return (
    <div className="app game">
      <header className="game-top">
        <button className="icon-btn" type="button" aria-label="退出本局" onClick={exit}>
          ←
        </button>
        <div className="game-title">
          <span>
            <RubyText text={isChallenge ? '闯关模式' : '自由练习'} />
          </span>
          <small>
            {size} × {size}
          </small>
        </div>
        <button
          className="icon-btn"
          type="button"
          aria-label={state.phase === 'paused' ? '继续' : '暂停'}
          disabled={state.phase !== 'playing' && state.phase !== 'paused'}
          onClick={togglePause}
        >
          {state.phase === 'paused' ? '▶' : '⏸'}
        </button>
      </header>

      {isChallenge && (
        <div className="quiz-dots" aria-label={`第 ${questionNo} 题，共 ${total} 题`}>
          {state.plans.map((_, index) => {
            const done = state.records[index];
            const className = done
              ? done.completed
                ? 'dot done'
                : 'dot missed'
              : index === state.index
                ? 'dot current'
                : 'dot';
            return <span key={index} className={className} />;
          })}
        </div>
      )}

      <div className="hud-stats">
        <div className={`hud-stat${warning ? ' is-warning' : ''}`}>
          <span>
            <RubyText text="时间" />
          </span>
          <strong>
            {isChallenge ? formatCountdown(remaining) : formatDuration(elapsed)}
          </strong>
        </div>
        <div className="hud-stat">
          <span>
            <RubyText text="步数" />
          </span>
          <strong>{state.steps}</strong>
        </div>
        <div className="hud-stat">
          <span>
            <RubyText text={isChallenge ? '题目' : '时限'} />
          </span>
          <strong>
            {isChallenge ? `${questionNo} / ${total}` : <RubyText text="不限时" />}
          </strong>
        </div>
      </div>

      {isChallenge && (
        <div className={`timebar${warning ? ' warning' : ''}`}>
          <i style={{ width: `${progress * 100}%` }} />
        </div>
      )}

      <div className="board-stage">
        <GameBoard
          board={state.board}
          size={size}
          disabled={state.phase !== 'playing'}
          hint={state.hint}
          onTileClick={handleTile}
          onDirection={handleDirection}
        />

        {state.phase === 'prep' && (
          <div className="stage-overlay">
            <div className="overlay-card prep">
              <span className="eyebrow">
                <RubyText text={`第 ${questionNo} 题`} />
              </span>
              <strong className="prep-count">{prepCount}</strong>
              <p>
                <RubyText text="准备好了吗？" />
              </p>
            </div>
          </div>
        )}

        {state.phase === 'paused' && (
          <div className="stage-overlay">
            <div className="overlay-card">
              <span className="result-emoji" aria-hidden="true">
                ☕
              </span>
              <h2>
                <RubyText text="已暂停" />
              </h2>
              <p className="result-line">
                <RubyText text="计时已经停止，休息一下。" />
              </p>
              <button className="btn btn-primary btn-wide" type="button" onClick={togglePause}>
                <RubyText text="继续" />
              </button>
            </div>
          </div>
        )}

        {state.phase === 'done' && (
          <div className="stage-overlay">
            <div className={`overlay-card result${state.lastCompleted ? ' good' : ' bad'}`}>
              <span className="result-emoji" aria-hidden="true">
                {state.lastCompleted ? '🎉' : '⏰'}
              </span>
              <h2>
                <RubyText text={state.lastCompleted ? '完成！' : '时间到'} />
              </h2>
              <p className="result-line">
                <RubyText
                  text={
                    state.lastCompleted
                      ? `${formatDuration(state.elapsedMs)} · ${state.steps} 步`
                      : `${formatDuration(state.limitMs)} 内没有完成`
                  }
                />
              </p>
              <div className="result-score">
                +{record?.score ?? 0} <RubyText text="分" />
              </div>
              {isChallenge ? (
                <button className="btn btn-primary btn-wide" type="button" onClick={nextQuestion}>
                  <RubyText text={state.index + 1 < total ? '下一题' : '查看本局结果'} />
                </button>
              ) : (
                <div className="overlay-actions">
                  <button className="btn btn-ghost" type="button" onClick={finishPractice}>
                    <RubyText text="查看记录" />
                  </button>
                  <button className="btn btn-primary" type="button" onClick={practiceAgain}>
                    <RubyText text="再练一题" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {!isChallenge && (state.phase === 'playing' || state.phase === 'paused') && (
        <div className="practice-tools">
          <button className="btn btn-ghost practice-btn" type="button" onClick={requestHint}>
            <span aria-hidden="true">💡 </span>
            <RubyText text="看一步提示" />
          </button>
          <button className="btn btn-ghost practice-btn" type="button" onClick={restartPractice}>
            <span aria-hidden="true">↺ </span>
            <RubyText text="重新开始" />
          </button>
        </div>
      )}

      <p className="game-tip">
        <RubyText text={tip} />
      </p>
    </div>
  );
}

export default GameScreen;
