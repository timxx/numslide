import { describe, expect, it } from 'vitest';
import { isGoalReached, moveTile } from '../src/core/board';
import { TUTORIAL_LESSONS } from '../src/core/tutorial';
import { TUTORIAL_DEMO_MOVES } from '../src/core/tutorial-data';

describe('tutorial lessons', () => {
  it('ships the beginner lessons with unique ids', () => {
    expect(TUTORIAL_LESSONS).toHaveLength(12);
    expect(new Set(TUTORIAL_LESSONS.map((lesson) => lesson.id)).size).toBe(
      TUTORIAL_LESSONS.length,
    );
  });

  it('names the technique and the part of every lesson', () => {
    for (const lesson of TUTORIAL_LESSONS) {
      expect(lesson.title.trim(), lesson.id).not.toBe('');
      expect(lesson.subtitle.trim(), lesson.id).not.toBe('');
      expect(lesson.technique.trim(), lesson.id).not.toBe('');
      expect(['规则', '方法', '4×4'], lesson.id).toContain(lesson.part);
      expect(lesson.tips.length, lesson.id).toBeGreaterThanOrEqual(3);
      for (const tip of lesson.tips) {
        expect(tip.trim(), lesson.id).not.toBe('');
      }
    }
  });

  it('uses square boards with every tile exactly once', () => {
    for (const lesson of TUTORIAL_LESSONS) {
      const size = Math.sqrt(lesson.board.length);
      expect([3, 4], lesson.id).toContain(size);
      expect(
        [...lesson.board].sort((a, b) => a - b),
        lesson.id,
      ).toEqual(Array.from({ length: lesson.board.length }, (_, index) => index));
    }
  });

  it('covers both 3x3 and 4x4 practice', () => {
    const sizes = new Set(TUTORIAL_LESSONS.map((lesson) => lesson.board.length));
    expect(sizes.has(9)).toBe(true);
    expect(sizes.has(16)).toBe(true);
  });

  it('points every goal at a real cell and tile', () => {
    for (const lesson of TUTORIAL_LESSONS) {
      for (const [cell, tile] of Object.entries(lesson.goal)) {
        const index = Number(cell);
        expect(Number.isInteger(index), lesson.id).toBe(true);
        expect(index, lesson.id).toBeLessThan(lesson.board.length);
        expect(tile, lesson.id).toBeGreaterThanOrEqual(1);
        expect(tile, lesson.id).toBeLessThan(lesson.board.length);
      }
    }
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

  it('demonstrates exactly the guided steps when a lesson has them', () => {
    const guided = TUTORIAL_LESSONS.filter((lesson) => lesson.guide?.length);
    expect(guided.length).toBeGreaterThanOrEqual(6);

    for (const lesson of guided) {
      expect(lesson.kind, lesson.id).toBe('goal');

      // 演示必须走带练的顺序，否则小朋友看到的是另一套解法。
      expect(lesson.demoMoves, lesson.id).toEqual(lesson.guide!.map((step) => step.move));

      let board = lesson.board;
      for (const [index, step] of lesson.guide!.entries()) {
        expect(step.text.trim(), lesson.id).not.toBe('');
        expect(step.text, `${lesson.id} step ${index + 1}`).toContain(
          String(board[step.move]),
        );
        const next = moveTile(board, step.move);
        expect(next, `${lesson.id} guide step ${index + 1}`).not.toBeNull();
        board = next as number[];
      }
      expect(isGoalReached(board, lesson.goal), lesson.id).toBe(true);
    }
  });

  it('teaches every technique with a hands-on lesson', () => {
    const techniques = new Set(
      TUTORIAL_LESSONS.flatMap((lesson) => (lesson.guide ? [lesson.technique] : [])),
    );
    for (const name of ['空格引路', '让位', '转一圈']) {
      expect([...techniques], name).toContain(name);
    }
  });

  it('only gives short lessons a step-by-step guide', () => {
    for (const lesson of TUTORIAL_LESSONS) {
      if (!lesson.guide) continue;
      expect(lesson.guide.length, lesson.id).toBeLessThanOrEqual(9);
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
