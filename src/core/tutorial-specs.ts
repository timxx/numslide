import type { Board, GoalMap } from './types';

export type TutorialKind = 'intro' | 'show' | 'goal';

export interface TutorialSpec {
  id: string;
  title: string;
  subtitle: string;
  tips: string[];
  kind: TutorialKind;
  board: Board;
  /** Cell index -> tile value that must be in that cell. */
  goal: GoalMap;
  /** For intro lessons: how many legal moves complete the lesson. */
  targetMoves?: number;
}

export const SOLVED_3: Board = [1, 2, 3, 4, 5, 6, 7, 8, 0];

export const SOLVED_3_GOAL: GoalMap = {
  0: 1,
  1: 2,
  2: 3,
  3: 4,
  4: 5,
  5: 6,
  6: 7,
  7: 8,
};

export const TUTORIAL_SPECS: readonly TutorialSpec[] = [
  {
    id: 'rules',
    title: '先认识棋盘',
    subtitle: '数字只能滑进旁边的空格',
    kind: 'intro',
    board: [1, 2, 3, 4, 0, 5, 6, 7, 8],
    goal: {},
    targetMoves: 1,
    tips: [
      '棋盘上有一个空格，数字块可以滑进空格。',
      '只有挨着空格的数字才能动，不能隔着数字跳过去。',
      '点一下空格旁边的数字，看看会发生什么。',
    ],
  },
  {
    id: 'goal',
    title: '记住目标样子',
    subtitle: '1 到 8 按顺序排好',
    kind: 'show',
    board: SOLVED_3,
    goal: SOLVED_3_GOAL,
    tips: [
      '目标：1 到 8 从左到右、从上到下排整齐。',
      '右下角最后留一个空格。',
      '每一行都是从小到大的，这样就算完成。',
    ],
  },
  {
    id: 'one',
    title: '把 1 送回家',
    subtitle: '先找到左上角的位置',
    kind: 'goal',
    board: [2, 3, 0, 1, 4, 5, 6, 7, 8],
    goal: { 0: 1 },
    tips: [
      '1 要回到左上角。',
      '先把空格挪到 1 的旁边，再推着 1 走。',
      '不用管别的数字，先把 1 放好。',
    ],
  },
  {
    id: 'two',
    title: '再排好 1 和 2',
    subtitle: '第一行从左往右',
    kind: 'goal',
    board: [1, 3, 4, 2, 5, 0, 6, 7, 8],
    goal: { 0: 1, 1: 2 },
    tips: [
      '1 已经在左上角了，接着把 2 放到它右边。',
      '动的时候尽量别把 1 挤走。',
      '空格是给数字让路用的，先想好再点。',
    ],
  },
  {
    id: 'row',
    title: '排好第一行',
    subtitle: '1、2、3 一起就位',
    kind: 'goal',
    board: [0, 1, 2, 4, 5, 3, 7, 8, 6],
    goal: { 0: 1, 1: 2, 2: 3 },
    tips: [
      '第一行要排成 1、2、3，可是 3 卡在下面。',
      '先把 1、2 让开一点，给 3 腾出位置，转个圈再回来。',
      '这叫「借位」，是华容道最常用的小技巧。',
    ],
  },
  {
    id: 'full',
    title: '完整挑战',
    subtitle: '看一遍，再自己试一次',
    kind: 'goal',
    board: [7, 2, 4, 5, 0, 6, 8, 3, 1],
    goal: SOLVED_3_GOAL,
    tips: [
      '先排第一行，再排第一列，最后收尾。',
      '一步一步来，不着急。',
      '点「演示给我看」可以先看一遍完整解法。',
    ],
  },
];
