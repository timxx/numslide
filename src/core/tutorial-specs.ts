import type { Board, GoalMap } from './types';

export type TutorialKind = 'intro' | 'show' | 'goal';
export type TutorialPart = '规则' | '方法' | '4×4';

export interface TutorialGuideStep {
  /**
   * 这一步要点哪一格（格子编号，不是数字）。
   * 教程会高亮这一格，点别的会被拦下来。
   */
  move: number;
  /** 给小朋友看的一句话：点哪个数字、为什么要这样走。 */
  text: string;
}

export interface TutorialSpec {
  id: string;
  title: string;
  subtitle: string;
  /** 这一招的名字，比如「让位」「转一圈」。 */
  technique: string;
  tips: string[];
  kind: TutorialKind;
  part: TutorialPart;
  board: Board;
  /** Cell index -> tile value that must be in that cell. */
  goal: GoalMap;
  /** For intro lessons: how many legal moves complete the lesson. */
  targetMoves?: number;
  /**
   * 分步带练：每一步点哪一格、为什么。
   * 有 guide 的课，演示也照着这个顺序走，保证「看到的」和「讲的」是同一套办法。
   */
  guide?: readonly TutorialGuideStep[];
}

export const SOLVED_3: Board = [1, 2, 3, 4, 5, 6, 7, 8, 0];

function fullGoal(count: number): GoalMap {
  return Object.fromEntries(Array.from({ length: count }, (_, index) => [index, index + 1]));
}

export const SOLVED_3_GOAL: GoalMap = fullGoal(8);
export const SOLVED_4_GOAL: GoalMap = fullGoal(15);

export const TUTORIAL_SPECS: readonly TutorialSpec[] = [
  {
    id: 'rules',
    title: '先认识棋盘',
    subtitle: '数字只能滑进旁边的空格',
    technique: '空格引路',
    kind: 'intro',
    part: '规则',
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
    technique: '目标',
    kind: 'show',
    part: '规则',
    board: SOLVED_3,
    goal: SOLVED_3_GOAL,
    tips: [
      '目标：1 到 8 从左到右、从上到下排整齐。',
      '右下角最后留一个空格。',
      '每一行都是从小到大的，这样就算完成。',
    ],
  },
  {
    id: 'round',
    title: '一局怎么玩',
    subtitle: '5 道题，一道一道来',
    technique: '计分',
    kind: 'show',
    part: '规则',
    board: SOLVED_3,
    goal: SOLVED_3_GOAL,
    tips: [
      '一局闯关有 5 道题，每题单独计时，从易到难。',
      '每题 20 分：完成 12 分；时间和步数各 4 分，越快、步数越少，这两项越高。',
      '时间到了还没拼好，这道题就是 0 分。',
      '每滑一下算一步，不能反悔；想不出来可以暂停，计时会停。',
    ],
  },
  {
    id: 'one',
    title: '把 1 送回家',
    subtitle: '先找左上角的位置',
    technique: '空格引路',
    kind: 'goal',
    part: '方法',
    board: [2, 3, 0, 1, 4, 5, 6, 7, 8],
    goal: { 0: 1 },
    tips: [
      '1 要回到左上角。',
      '数字只会往空格那一边滑，所以想让 1 往上，空格得先到 1 的上面。',
      '空格离得远也没关系，一格一格把它挪过去。',
    ],
    guide: [
      { move: 1, text: '先点 3，让它往右让一格，把 1 上面的位置空出来。' },
      { move: 0, text: '再点 2，空格就落到 1 的正上方了。' },
      { move: 3, text: '最后点 1，它顺着空格往上滑，1 就回家了。' },
    ],
  },
  {
    id: 'two',
    title: '把 1 和 2 排成一对',
    subtitle: '1 别动，把 2 请到旁边',
    technique: '空格引路',
    kind: 'goal',
    part: '方法',
    board: [1, 3, 4, 0, 5, 2, 6, 7, 8],
    goal: { 0: 1, 1: 2 },
    tips: [
      '1 已经在左上角，接着把 2 放到它右边。',
      '空格要先绕到 2 的另一边，才能把 2 往中间推。',
      '1 已经排好了，就别再碰它，动一下前面的功夫就白费了。',
    ],
    guide: [
      { move: 4, text: '点 5，往左滑一格，把中间的位置空出来。' },
      { move: 5, text: '点 2，往左滑，让它离 1 近一点。' },
      { move: 2, text: '点 4，往下滑，空格绕到右上角去。' },
      { move: 1, text: '点 3，往右滑，给 2 让出上面的位置。' },
      { move: 4, text: '最后点 2，往上滑，1 和 2 就并排站好了。' },
    ],
  },
  {
    id: 'row',
    title: '第一行的最后两个',
    subtitle: '2 和 3 要一起排进去',
    technique: '让位',
    kind: 'goal',
    part: '方法',
    board: [1, 3, 5, 4, 2, 6, 7, 8, 0],
    goal: { 0: 1, 1: 2, 2: 3 },
    tips: [
      '第一行最后两个最难：2 和 3 一个一个塞，会互相挡路。',
      '办法是先把 3 放到 2 的位置上，再让 2 待在 3 的正下方——现在这个局面就是这么摆的。',
      '空格挪到 3 的右边，3 往右一滑，2 就顺着空位上来了。',
      '这一招叫「让位」，4×4 的第一行也要用它。',
    ],
    guide: [
      { move: 5, text: '点 6，空格先顺着右边往上爬一格。' },
      { move: 2, text: '再点 5，空格就爬到右上角了。' },
      { move: 1, text: '点 3，往右滑，站到第一行最右边。' },
      { move: 4, text: '最后点 2，往上滑，2 和 3 都到位了。' },
    ],
  },
  {
    id: 'finish3',
    title: '最后三个转一圈',
    subtitle: '第一行、第一列排好之后',
    technique: '转一圈',
    kind: 'goal',
    part: '方法',
    board: [1, 2, 3, 4, 6, 8, 7, 5, 0],
    goal: SOLVED_3_GOAL,
    tips: [
      '第一行排好后，再把 4 和 7 排成左边一列。',
      '剩下右下角 3 个数字加一个空格，转一圈就能回位，不会卡住。',
      '动手前先想好往哪边转，转一半再改方向就麻烦了。',
    ],
    guide: [
      { move: 5, text: '点 8，往下滑，先把右下角的位置让出来。' },
      { move: 4, text: '点 6，往右滑，给 5 让出位置。' },
      { move: 7, text: '点 5，往上滑一步。' },
      { move: 8, text: '最后点 8，往左滑，收尾完成。' },
    ],
  },
  {
    id: 'full',
    title: '完整挑战',
    subtitle: '三招连起来用',
    technique: '总复习',
    kind: 'goal',
    part: '方法',
    board: [7, 2, 4, 5, 0, 6, 8, 3, 1],
    goal: SOLVED_3_GOAL,
    tips: [
      '先排第一行：1、2 用「引路」，3 用「让位」。',
      '再排第一列：把 4、7 排成一列。',
      '最后右下角「转一圈」收尾。',
      '先点「演示给我看」看一遍完整解法，再自己走一遍。',
    ],
  },
  {
    id: 'parity',
    title: '4×4 有些摆法拼不好',
    subtitle: '不是所有打乱都能还原',
    technique: '奇偶',
    kind: 'show',
    part: '4×4',
    board: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0],
    goal: SOLVED_4_GOAL,
    tips: [
      '把 14 和 15 只换一个位置，看着只差一点，其实永远拼不好。',
      '4×4 的摆法里，只有一半能还原，另一半怎么转都没用。',
      '游戏里的题目都是从拼好的状态打乱的，所以一定有解。',
    ],
  },
  {
    id: 'ring4',
    title: '4×4：先排一行一列',
    subtitle: '排好 1-4 和 5、9、13',
    technique: '降阶',
    kind: 'show',
    part: '4×4',
    // 第一行和第一列已排好，里面的 3×3 是一个打乱过的局面。
    board: [1, 2, 3, 4, 5, 14, 7, 10, 9, 11, 0, 12, 13, 15, 8, 6],
    goal: SOLVED_4_GOAL,
    tips: [
      '4×4 也用「一行一行」的办法，先排第一行和第一列。',
      '先排第一行 1、2、3、4，再排第一列 5、9、13。',
      '这两排排好后，右下角剩下的 9 个格子就是一个 3×3，用前面的方法继续。',
      '这个办法叫「降阶」：把 4×4 变成 3×3。',
    ],
  },
  {
    id: 'pair4',
    title: '4×4 第一行的最后两个',
    subtitle: '3 和 4 要一起排',
    technique: '让位',
    kind: 'goal',
    part: '4×4',
    // 4 先占住 3 的位置，3 在 4 的正下方，空格在 4 的右边。
    board: [1, 2, 4, 0, 5, 6, 3, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    goal: { 0: 1, 1: 2, 2: 3, 3: 4 },
    tips: [
      '4×4 的第一行要排 1、2、3、4，最后两个比较难。',
      '和第 6 课一样：先把 4 放到 3 该在的位置，再把 3 放到 4 的正下方。',
      '空格挪到 4 的右边，4 往右滑，3 就顺着空位上来了。',
    ],
    guide: [
      { move: 2, text: '点 4，往右滑，它先占住 3 的位置。' },
      { move: 6, text: '点 3，往上滑，3 和 4 就并排站好了。' },
    ],
  },
  {
    id: 'last3',
    title: '4×4 最后三个转一圈',
    subtitle: '空格带着 11、12、15 走一圈',
    technique: '转一圈',
    kind: 'goal',
    part: '4×4',
    board: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 13, 14, 11, 0],
    goal: SOLVED_4_GOAL,
    tips: [
      '9、10、13、14 排好后，只剩 11、12、15 和空格。',
      '不要硬塞，让空格带着三个数字转一圈。',
      '先看谁该去哪个位置，再决定顺时针还是逆时针。',
    ],
    guide: [
      { move: 11, text: '点 15，往下滑，空格先让到右下角。' },
      { move: 10, text: '点 12，往右滑，让它先让开。' },
      { move: 14, text: '点 11，往上滑，11 回到第三行。' },
      { move: 15, text: '点 15，往左滑，15 回到右下角。' },
    ],
  },
];
