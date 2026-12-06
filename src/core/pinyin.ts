/**
 * 拼音标注数据与工具。
 *
 * 拼音用「音节 + 声调数字」存储（如 `shu4`），显示时再转成带声调的字母（`shù`）。
 * 这样比手写声调符号好检查，单元测试也能直接比对音节。
 */

/** 单个汉字的读音。多音字按本站在用词里的读法取一个。 */
export const PINYIN_DICT: Record<string, string> = {
  一: 'yi1', 时: 'shi2', 数: 'shu4', 题: 'ti2', 的: 'de5', 步: 'bu4', 成: 'cheng2',
  分: 'fen1', 看: 'kan4', 空: 'kong4', 字: 'zi4', 完: 'wan2', 练: 'lian4', 到: 'dao4',
  第: 'di4', 再: 'zai4', 记: 'ji4', 试: 'shi4', 排: 'pai2', 下: 'xia4', 局: 'ju2',
  格: 'ge2', 先: 'xian1', 关: 'guan1', 习: 'xi2', 录: 'lu4', 好: 'hao3', 点: 'dian3',
  用: 'yong4', 慢: 'man4', 来: 'lai2', 不: 'bu4', 有: 'you3', 上: 'shang4', 我: 'wo3',
  回: 'hui2', 这: 'zhe4', 把: 'ba3', 了: 'le5', 闯: 'chuang3', 示: 'shi4', 每: 'mei3',
  最: 'zui4', 个: 'ge4', 页: 'ye4', 着: 'zhe5', 自: 'zi4', 行: 'hang2', 已: 'yi3',
  开: 'kai1', 本: 'ben3', 目: 'mu4', 限: 'xian4', 计: 'ji4', 钟: 'zhong1', 能: 'neng2',
  就: 'jiu4', 啦: 'la5', 会: 'hui4', 可: 'ke3', 小: 'xiao3', 次: 'ci4', 清: 'qing1',
  返: 'fan3', 首: 'shou3', 给: 'gei3', 演: 'yan3', 课: 'ke4', 新: 'xin1', 始: 'shi3',
  停: 'ting2', 间: 'jian1', 结: 'jie2', 边: 'bian1', 以: 'yi3', 置: 'zhi4', 整: 'zheng3',
  棋: 'qi2', 盘: 'pan2', 进: 'jin4', 和: 'he2', 后: 'hou4', 秒: 'miao3', 想: 'xiang3',
  左: 'zuo3', 经: 'jing1', 模: 'mo2', 式: 'shi4', 由: 'you2', 没: 'mei2', 旁: 'pang2',
  滑: 'hua2', 动: 'dong4', 华: 'hua2', 道: 'dao4', 设: 'she4', 你: 'ni3', 教: 'jiao4',
  程: 'cheng2', 手: 'shou3', 快: 'kuai4', 更: 'geng4', 路: 'lu4', 标: 'biao1', 只: 'zhi3',
  在: 'zai4', 走: 'zou3', 放: 'fang4', 从: 'cong2', 右: 'you4', 角: 'jiao3', 是: 'shi4',
  位: 'wei4', 己: 'ji3', 重: 'chong2', 出: 'chu1', 继: 'ji4', 续: 'xu4', 暂: 'zan4',
  共: 'gong4', 准: 'zhun3', 查: 'cha2', 果: 'guo3', 方: 'fang1', 块: 'kuai4', 按: 'an4',
  容: 'rong2', 多: 'duo1', 挑: 'tiao1', 战: 'zhan4', 学: 'xue2', 都: 'dou1', 玩: 'wan2',
  所: 'suo3', 法: 'fa3', 恢: 'hui1', 复: 'fu4', 得: 'de2', 未: 'wei4', 错: 'cuo4',
  别: 'bie2', 急: 'ji2', 正: 'zheng4', 子: 'zi5', 遍: 'bian4', 让: 'rang4', 样: 'yang4',
  列: 'lie4', 里: 'li3', 退: 'tui4', 绩: 'ji4', 保: 'bao3', 存: 'cun2', 备: 'bei4',
  提: 'ti2', 也: 'ye3', 或: 'huo4', 天: 'tian1', 齐: 'qi2', 少: 'shao3', 选: 'xuan3',
  大: 'da4', 佳: 'jia1', 无: 'wu2', 全: 'quan2', 部: 'bu4', 还: 'hai2', 答: 'da2',
  对: 'dui4', 太: 'tai4', 棒: 'bang4', 加: 'jia1', 油: 'you2', 确: 'que4', 常: 'chang2',
  束: 'shu4', 算: 'suan4', 当: 'dang1', 前: 'qian2', 单: 'dan1', 独: 'du2', 台: 'tai2',
  认: 'ren4', 生: 'sheng1', 挨: 'ai1', 住: 'zhu4', 它: 'ta1', 去: 'qu4', 中: 'zhong1',
  面: 'mian4', 要: 'yao4', 蓝: 'lan2', 框: 'kuang4', 吗: 'ma5', 止: 'zhi3', 休: 'xiu1',
  息: 'xi1', 内: 'nei4', 击: 'ji1', 向: 'xiang4', 键: 'jian4', 变: 'bian4', 高: 'gao1',
  择: 'ze2', 入: 'ru4', 门: 'men2', 阶: 'jie1', 功: 'gong1', 调: 'tiao2', 机: 'ji1',
  电: 'dian4', 脑: 'nao3', 打: 'da3', 同: 'tong2', 网: 'wang3', 址: 'zhi3', 今: 'jin1',
  月: 'yue4', 日: 'ri4', 筛: 'shai1', 累: 'lei3', 满: 'man3', 达: 'da2', 人: 'ren2',
  很: 'hen3', 线: 'xian4', 非: 'fei1', 漂: 'piao4', 亮: 'liang4', 总: 'zong3', 平: 'ping2',
  均: 'jun1', 类: 'lei4', 误: 'wu4', 厉: 'li4', 害: 'hai4', 冲: 'chong1', 刺: 'ci4',
  宽: 'kuan1', 松: 'song1', 倒: 'dao4', 长: 'chang2', 些: 'xie1', 于: 'yu2', 切: 'qie1',
  据: 'ju4', 浏: 'liu2', 览: 'lan3', 器: 'qi4', 传: 'chuan2', 默: 'mo4', 版: 'ban3',
  吧: 'ba5', 真: 'zhen1', 轮: 'lun2', 任: 'ren4', 意: 'yi4', 们: 'men5', 照: 'zhao4',
  度: 'du4', 明: 'ming2', 白: 'bai2', 翻: 'fan1', 制: 'zhi4', 作: 'zuo4', 识: 'shi2',
  才: 'cai2', 隔: 'ge2', 跳: 'tiao4', 过: 'guo4', 发: 'fa1', 什: 'shen2', 么: 'me5',
  顺: 'shun4', 序: 'xu4', 留: 'liu2', 送: 'song4', 家: 'jia1', 找: 'zhao3', 挪: 'nuo2',
  推: 'tui1', 管: 'guan3', 往: 'wang3', 接: 'jie1', 候: 'hou4', 尽: 'jin4', 量: 'liang4',
  挤: 'ji3', 起: 'qi3', 卡: 'ka3', 腾: 'teng2', 转: 'zhuan4', 圈: 'quan1', 叫: 'jiao4',
  借: 'jie4', 技: 'ji4', 巧: 'qiao3', 收: 'shou1', 尾: 'wei3', 解: 'jie3',
  拼: 'pin1', 音: 'yin1', 注: 'zhu4', 与: 'yu3', 具: 'ju4', 节: 'jie2', 声: 'sheng1',
  储: 'chu3', 如: 'ru2', 显: 'xian3', 带: 'dai4', 母: 'mu3', 比: 'bi3', 写: 'xie3',
  符: 'fu2', 号: 'hao4', 检: 'jian3', 元: 'yuan2', 测: 'ce4', 直: 'zhi2', 汉: 'han4',
  读: 'du2', 站: 'zhan4', 词: 'ci2', 取: 'qu3', 组: 'zu3', 优: 'you1', 表: 'biao3',
  身: 'shen1', 两: 'liang3', 应: 'ying4', 轻: 'qing1', 缺: 'que1', 失: 'shi1', 哪: 'na3',
  句: 'ju4', 纯: 'chun2', 段: 'duan4', 文: 'wen2', 需: 'xu1', 原: 'yuan2', 输: 'shu1',
  额: 'e2', 外: 'wai4', 包: 'bao1', 层: 'ceng2', 免: 'mian3', 乱: 'luan4', 针: 'zhen1',
  屏: 'ping2', 隐: 'yin3', 藏: 'cang2', 钮: 'niu3', 链: 'lian4', 访: 'fang3', 问: 'wen4',
  名: 'ming2', 仍: 'reng2', 然: 'ran2', 朗: 'lang3', 支: 'zhi1', 持: 'chi2', 语: 'yu3',
  场: 'chang3', 播: 'bo1', 被: 'bei4', 便: 'bian4', 朋: 'peng2', 友: 'you3', 掉: 'diao4',
  报: 'bao4', 听: 'ting1', 情: 'qing2', 避: 'bi4', 串: 'chuan4', 奇: 'qi2', 怪: 'guai4',
  换: 'huan4', 速: 'su4', 稍: 'shao1', 微: 'wei1', 适: 'shi4', 合: 'he2', 函: 'han2',
  安: 'an1', 地: 'di4', 做: 'zuo4', 叠: 'die2', 载: 'zai4', 触: 'chu4', 工: 'gong1',
  念: 'nian4', 而: 'er2', 体: 'ti3', 统: 'tong3', 改: 'gai3', 粗: 'cu1', 受: 'shou4',
  控: 'kong4', 那: 'na4', 即: 'ji2', 使: 'shi3', 孩: 'hai2',
  游: 'you2', 戏: 'xi4', 产: 'chan3', 品: 'pin3', 约: 'yue1', 其: 'qi2', 等: 'deng3',
  静: 'jing4', 户: 'hu4', 主: 'zhu3', 突: 'tu1', 口: 'kou3', 吓: 'xia4', 定: 'ding4',
  何: 'he2',
  规: 'gui1', 则: 'ze2', 难: 'nan2', 易: 'yi4', 差: 'cha4', 实: 'shi2', 永: 'yong3',
  远: 'yuan3', 摆: 'bai3', 另: 'ling4', 半: 'ban4', 怎: 'zen3', 状: 'zhuang4',
  态: 'tai4', 剩: 'sheng4', 降: 'jiang4', 较: 'jiao4', 该: 'gai1', 硬: 'ying4',
  塞: 'sai1', 谁: 'shei2', 决: 'jue2', 逆: 'ni4', 反: 'fan3', 悔: 'hui3', 办: 'ban4',
  种: 'zhong3', 占: 'zhan4', 三: 'san1', 依: 'yi1', 补: 'bu3', 临: 'lin2',
  各: 'ge4', 越: 'yue4', 项: 'xiang4', 懂: 'dong3', 亲: 'qin1', 者: 'zhe3',
  跟: 'gen1', 现: 'xian4',
  编: 'bian1', 拦: 'lan2', 话: 'hua4', 为: 'wei4', 招: 'zhao1', 证: 'zheng4',
  讲: 'jiang3', 套: 'tao4', 引: 'yin3', 离: 'li2', 系: 'xi4', 落: 'luo4', 请: 'qing3',
  绕: 'rao4', 碰: 'peng4', 夫: 'fu1', 费: 'fei4', 近: 'jin4', 并: 'bing4', 互: 'hu4',
  相: 'xiang1', 挡: 'dang3', 待: 'dai1', 爬: 'pa2', 之: 'zhi1', 麻: 'ma2', 烦: 'fan2',
  连: 'lian2', 偶: 'ou3', 儿: 'er2',
};

/** 多音字词组：整词读音，优先于单字表。 */
export const PINYIN_WORDS: Record<string, string> = {
  挑战: 'tiao3 zhan4',
  漂亮: 'piao4 liang5',
  着急: 'zhao2 ji2',
};

const HAN_PATTERN = /\p{Script=Han}/u;

export interface PinyinPart {
  /** 汉字本身（一个或两个字）。 */
  text: string;
  /** 每个汉字对应的带声调拼音。 */
  syllables: string[];
}

type Segment = { han: true; char: string; pinyin: string } | { han: false; text: string };

const TONE_MARKS: Record<string, string[]> = {
  a: ['ā', 'á', 'ǎ', 'à'],
  e: ['ē', 'é', 'ě', 'è'],
  i: ['ī', 'í', 'ǐ', 'ì'],
  o: ['ō', 'ó', 'ǒ', 'ò'],
  u: ['ū', 'ú', 'ǔ', 'ù'],
  ü: ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
};

/** 把 `shu4` 这样的音节转成 `shù`。轻声（5 或缺失）不加声调。 */
export function toToneMark(syllable: string): string {
  const match = /^([a-zü]+)([1-5])?$/.exec(syllable);
  if (!match) return syllable;
  const base = match[1];
  const tone = Number(match[2] ?? '5');
  if (tone < 1 || tone > 4) return base;
  const index = markIndex(base);
  if (index < 0) return base;
  const vowel = base[index];
  const marked = TONE_MARKS[vowel]?.[tone - 1];
  if (!marked) return base;
  return `${base.slice(0, index)}${marked}${base.slice(index + 1)}`;
}

/** 声调符号标在哪个字母上（a、o、e 优先，iu 标 u，ui 标 i）。 */
function markIndex(base: string): number {
  const lower = base.toLowerCase();
  const order = ['a', 'o', 'e'];
  for (const vowel of order) {
    const index = lower.indexOf(vowel);
    if (index >= 0) return index;
  }
  if (lower.includes('iu')) return lower.indexOf('u');
  if (lower.includes('ui')) return lower.indexOf('i');
  const lastVowel = Math.max(
    lower.lastIndexOf('i'),
    lower.lastIndexOf('u'),
    lower.lastIndexOf('ü'),
  );
  return lastVowel;
}

/** 单个汉字的带声调拼音；不是汉字或没有收录时返回 `''`。 */
export function pinyinOf(char: string): string {
  const raw = PINYIN_DICT[char];
  return raw ? toToneMark(raw) : '';
}

/** 整句的纯拼音（用于调试与测试）。 */
export function pinyinText(text: string): string {
  return segmentText(text)
    .map((segment) => (segment.han ? segment.pinyin : segment.text))
    .join(' ');
}

/** 把一段文字切成「需要标注拼音的汉字」和「原样输出的文字」。 */
export function segmentText(text: string): Segment[] {
  const segments: Segment[] = [];
  let pending = '';
  let cursor = 0;

  const flush = () => {
    if (pending) {
      segments.push({ han: false, text: pending });
      pending = '';
    }
  };

  while (cursor < text.length) {
    const word = matchWord(text, cursor);
    if (word) {
      flush();
      const syllables = PINYIN_WORDS[word].split(' ');
      for (let i = 0; i < word.length; i += 1) {
        segments.push({ han: true, char: word[i], pinyin: toToneMark(syllables[i]) });
      }
      cursor += word.length;
      continue;
    }

    const char = text[cursor];
    if (!HAN_PATTERN.test(char)) {
      pending += char;
      cursor += 1;
      continue;
    }

    const raw = PINYIN_DICT[char];
    if (!raw) {
      pending += char;
      cursor += 1;
      continue;
    }

    flush();
    segments.push({ han: true, char, pinyin: toToneMark(raw) });
    cursor += 1;
  }

  flush();
  return segments;
}

function matchWord(text: string, cursor: number): string | null {
  for (const word of Object.keys(PINYIN_WORDS)) {
    if (text.startsWith(word, cursor)) return word;
  }
  return null;
}
