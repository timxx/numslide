import { TUTORIAL_DEMO_MOVES } from './tutorial-data';
import { TUTORIAL_SPECS, type TutorialSpec } from './tutorial-specs';

export interface TutorialLesson extends TutorialSpec {
  /** Tile indices to move, in order, for the built-in demonstration. */
  demoMoves: number[];
}

export const TUTORIAL_LESSONS: readonly TutorialLesson[] = TUTORIAL_SPECS.map((spec) => ({
  ...spec,
  demoMoves: TUTORIAL_DEMO_MOVES[spec.id] ?? [],
}));
