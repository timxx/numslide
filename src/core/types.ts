export type Board = number[];
export type Size = 3 | 4;
export type Direction = 'up' | 'down' | 'left' | 'right';

/** Maps a board cell index to the tile value that must occupy it. */
export type GoalMap = Readonly<Record<number, number>>;
