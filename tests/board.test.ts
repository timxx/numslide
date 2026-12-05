import { describe, expect, it } from 'vitest';
import {
  boardKey,
  blankIndex,
  canMove,
  createSolved,
  isGoalReached,
  isSolved,
  moveByDirection,
  moveTile,
  neighbors,
} from '../src/core/board';

describe('createSolved', () => {
  it('creates a 3x3 solved board', () => {
    expect(createSolved(3)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 0]);
  });

  it('creates a 4x4 solved board', () => {
    const board = createSolved(4);
    expect(board).toHaveLength(16);
    expect(board.slice(0, 15)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    expect(board[15]).toBe(0);
  });
});

describe('isSolved', () => {
  it('accepts the solved board', () => {
    expect(isSolved(createSolved(3))).toBe(true);
  });

  it('rejects a board with two swapped tiles', () => {
    expect(isSolved([1, 2, 3, 4, 5, 6, 7, 0, 8])).toBe(false);
  });
});

describe('blankIndex', () => {
  it('finds the blank tile', () => {
    expect(blankIndex([1, 2, 3, 4, 5, 6, 7, 0, 8])).toBe(7);
  });
});

describe('neighbors', () => {
  it('returns two neighbours for a corner', () => {
    expect(neighbors(0, 3).sort()).toEqual([1, 3]);
  });

  it('returns four neighbours for the centre', () => {
    expect(neighbors(4, 3).sort()).toEqual([1, 3, 5, 7]);
  });
});

describe('canMove', () => {
  const board = createSolved(3);

  it('allows tiles next to the blank', () => {
    expect(canMove(board, 7)).toBe(true);
    expect(canMove(board, 5)).toBe(true);
  });

  it('rejects tiles that are not next to the blank', () => {
    expect(canMove(board, 0)).toBe(false);
    expect(canMove(board, 4)).toBe(false);
  });

  it('rejects the blank itself and out-of-range indices', () => {
    expect(canMove(board, 8)).toBe(false);
    expect(canMove(board, -1)).toBe(false);
    expect(canMove(board, 9)).toBe(false);
  });
});

describe('moveTile', () => {
  it('swaps the tile with the blank and does not mutate the input', () => {
    const board = createSolved(3);
    const next = moveTile(board, 7);
    expect(next).toEqual([1, 2, 3, 4, 5, 6, 7, 0, 8]);
    expect(board).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 0]);
  });

  it('returns null for an illegal move', () => {
    expect(moveTile(createSolved(3), 0)).toBeNull();
  });
});

describe('moveByDirection', () => {
  const board = [1, 2, 3, 4, 5, 6, 7, 0, 8]; // blank at index 7

  it('moves the tile to the right into the blank when sliding left', () => {
    expect(moveByDirection(board, 'left')).toEqual({
      board: [1, 2, 3, 4, 5, 6, 7, 8, 0],
      tileIndex: 8,
    });
  });

  it('moves the tile above the blank down when sliding down', () => {
    expect(moveByDirection(board, 'down')).toEqual({
      board: [1, 2, 3, 4, 0, 6, 7, 5, 8],
      tileIndex: 4,
    });
  });

  it('returns null when the blank is against that edge', () => {
    const solved = createSolved(3); // blank at bottom-right
    expect(moveByDirection(solved, 'up')).toBeNull();
    expect(moveByDirection(solved, 'left')).toBeNull();
  });
});

describe('isGoalReached', () => {
  it('checks only the requested cells', () => {
    const board = [1, 2, 3, 4, 5, 6, 7, 0, 8];
    expect(isGoalReached(board, { 0: 1, 1: 2 })).toBe(true);
    expect(isGoalReached(board, { 0: 1, 2: 3, 8: 7 })).toBe(false);
  });
});

describe('boardKey', () => {
  it('produces a stable key', () => {
    expect(boardKey([1, 2, 3, 4, 5, 6, 7, 8, 0])).toBe('1-2-3-4-5-6-7-8-0');
  });
});
