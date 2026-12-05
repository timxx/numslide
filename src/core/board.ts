import type { Board, Direction, GoalMap, Size } from './types';

export function createSolved(size: Size): Board {
  const count = size * size;
  return [...Array.from({ length: count - 1 }, (_, i) => i + 1), 0];
}

export function sizeOf(board: Board): Size {
  return Math.sqrt(board.length) as Size;
}

export function blankIndex(board: Board): number {
  return board.indexOf(0);
}

/** Indices that share an edge with the given cell, in reading order. */
export function neighbors(index: number, size: Size): number[] {
  const row = Math.floor(index / size);
  const col = index % size;
  const result: number[] = [];
  if (row > 0) result.push(index - size);
  if (row < size - 1) result.push(index + size);
  if (col > 0) result.push(index - 1);
  if (col < size - 1) result.push(index + 1);
  return result;
}

export function canMove(board: Board, index: number): boolean {
  if (!Number.isInteger(index) || index < 0 || index >= board.length) return false;
  if (board[index] === 0) return false;
  return neighbors(blankIndex(board), sizeOf(board)).includes(index);
}

/** Returns a new board with the tile swapped into the blank, or null if illegal. */
export function moveTile(board: Board, index: number): Board | null {
  if (!canMove(board, index)) return null;
  const blank = blankIndex(board);
  const next = board.slice();
  next[blank] = board[index];
  next[index] = 0;
  return next;
}

/**
 * Slides the tile on the opposite side of the blank towards `direction`.
 * `left` means a tile moves left into the blank, so the blank moves right.
 */
export function moveByDirection(
  board: Board,
  direction: Direction,
): { board: Board; tileIndex: number } | null {
  const size = sizeOf(board);
  const blank = blankIndex(board);
  const row = Math.floor(blank / size);
  const col = blank % size;

  let tileRow = row;
  let tileCol = col;
  switch (direction) {
    case 'left':
      tileCol = col + 1;
      break;
    case 'right':
      tileCol = col - 1;
      break;
    case 'up':
      tileRow = row + 1;
      break;
    case 'down':
      tileRow = row - 1;
      break;
  }

  if (tileRow < 0 || tileRow >= size || tileCol < 0 || tileCol >= size) return null;
  const tileIndex = tileRow * size + tileCol;
  const next = moveTile(board, tileIndex);
  return next ? { board: next, tileIndex } : null;
}

export function isSolved(board: Board): boolean {
  for (let i = 0; i < board.length - 1; i += 1) {
    if (board[i] !== i + 1) return false;
  }
  return board[board.length - 1] === 0;
}

/** True when every cell named in `goal` currently holds the requested tile. */
export function isGoalReached(board: Board, goal: GoalMap): boolean {
  for (const key of Object.keys(goal)) {
    const index = Number(key);
    if (board[index] !== goal[index]) return false;
  }
  return true;
}

export function boardKey(board: Board): string {
  return board.join('-');
}
