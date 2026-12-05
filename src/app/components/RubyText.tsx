import { Fragment, useMemo } from 'react';
import { segmentText } from '../../core/pinyin';

interface RubyTextProps {
  /** 原始文字（不带拼音）。 */
  text: string;
}

/**
 * 给汉字加上拼音：每个汉字一个 <ruby>，拼音放在 <rt> 里。
 *
 * - `rt` 对读屏器隐藏，拼音不会被念两遍；
 * - 外层 span 带 aria-label，浏览器在计算可访问名字时会用整段原文，
 *   而不会把一串 ruby 拼接成「我 来 试 试」；
 * - `.rt` 的字体样式统一 inherit，避免被页面上原有的 `span` 选择器改小改粗。
 */
export function RubyText({ text }: RubyTextProps) {
  const segments = useMemo(() => segmentText(text), [text]);

  return (
    <span className="rt" aria-label={text}>
      {segments.map((segment, index) =>
        segment.han ? (
          <ruby key={`${segment.char}-${index}`}>
            {segment.char}
            <rt aria-hidden="true">{segment.pinyin}</rt>
          </ruby>
        ) : (
          <Fragment key={`text-${index}`}>{segment.text}</Fragment>
        ),
      )}
    </span>
  );
}
