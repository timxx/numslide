import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  PINYIN_DICT,
  PINYIN_WORDS,
  pinyinOf,
  pinyinText,
  segmentText,
  toToneMark,
} from '../src/core/pinyin';

const SOURCE_ROOT = path.resolve(import.meta.dirname, '../src');
const HAN = /\p{Script=Han}/u;

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return /\.(ts|tsx)$/.test(entry.name) ? [full] : [];
  });
}

describe('拼音数据', () => {
  it('站点里出现的每个汉字都有拼音', () => {
    const missing = new Set<string>();
    for (const file of walk(SOURCE_ROOT)) {
      const source = readFileSync(file, 'utf8');
      for (const char of source) {
        if (HAN.test(char) && !PINYIN_DICT[char]) missing.add(char);
      }
    }
    expect([...missing].join('')).toBe('');
  });

  it('音节格式统一为字母加声调', () => {
    for (const [char, syllable] of Object.entries(PINYIN_DICT)) {
      expect(syllable, `${char} 的读音`).toMatch(/^[a-z]+[1-5]$/);
    }
    for (const [word, syllables] of Object.entries(PINYIN_WORDS)) {
      expect(syllables.split(' '), `词组 ${word}`).toHaveLength(word.length);
    }
  });

  it('把声调数字转成声调符号', () => {
    expect(toToneMark('shu4')).toBe('shù');
    expect(toToneMark('ti2')).toBe('tí');
    expect(toToneMark('hao3')).toBe('hǎo');
    expect(toToneMark('de5')).toBe('de');
    expect(toToneMark('lü4')).toBe('lǜ');
    expect(toToneMark('liu2')).toBe('liú');
    expect(toToneMark('gui4')).toBe('guì');
  });
});

describe('拼音标注', () => {
  it('逐字标注汉字，非汉字原样保留', () => {
    const segments = segmentText('第 1 课');
    expect(segments).toEqual([
      { han: true, char: '第', pinyin: 'dì' },
      { han: false, text: ' 1 ' },
      { han: true, char: '课', pinyin: 'kè' },
    ]);
  });

  it('多音字按词读', () => {
    expect(pinyinText('挑战')).toBe('tiǎo zhàn');
    expect(pinyinText('漂亮')).toBe('piào liang');
    expect(pinyinText('慢慢来，不着急')).toBe('màn màn lái ， bù zháo jí');
  });

  it('没收录的汉字只显示原字', () => {
    expect(segmentText('𠮷')).toEqual([{ han: false, text: '𠮷' }]);
    expect(pinyinOf('A')).toBe('');
  });

  it('空格读 kòng', () => {
    expect(pinyinText('空格')).toBe('kòng gé');
  });
});
