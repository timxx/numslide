import { describe, expect, it } from 'vitest';
import { isGoalReached, moveTile } from '../src/core/board';
import { TUTORIAL_LESSONS } from '../src/core/tutorial';
import { TUTORIAL_DEMO_MOVES } from '../src/core/tutorial-data';

describe('tutorial lessons', () => {
  it('ships six lessons with unique ids', () => {
    expect(TUTORIAL_LESSONS).toHaveLength(6);
    expect(new Set(TUTORIAL_LESSONS.map((lesson) => lesson.id)).size).toBe(6);
  });

  it('has demo data for every lesson id', () => {
    for (const lesson of TUTORIAL_LESSONS) {
      expect(TUTORIAL_DEMO_MOVES[lesson.id]).toBeDefined();
    }
  });

  it('only uses generated moves that are legal and reach the lesson goal', () => {
    for (const lesson of TUTORIAL_LESSONS) {
      if (lesson.kind !== 'goal') {
        expect(lesson.demoMoves).toEqual([]);
        continue;
      }

      expect(lesson.demoMoves.length).toBeGreaterThan(0);
      let board = lesson.board;
      for (const index of lesson.demoMoves) {
        const next = moveTile(board, index);
        expect(next, `${lesson.id} move ${index}`).not.toBeNull();
        board = next as number[];
      }
      expect(isGoalReached(board, lesson.goal), lesson.id).toBe(true);
    }
  });

  it('gives intro lessons a reachable move target', () => {
    const intro = TUTORIAL_LESSONS.filter((lesson) => lesson.kind === 'intro');
    expect(intro.length).toBeGreaterThan(0);
    for (const lesson of intro) {
      expect(lesson.targetMoves).toBeGreaterThan(0);
    }
  });
});
