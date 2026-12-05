import { RubyText } from './RubyText';
import { speak, speechSupported } from '../speech';

interface SpeakButtonProps {
  /** 要朗读的文字。 */
  text: string;
  /** 按钮上的字，默认「朗读」。 */
  label?: string;
  className?: string;
}

/** 点一下就朗读的小按钮；浏览器不支持语音时不显示。 */
export function SpeakButton({ text, label = '朗读', className }: SpeakButtonProps) {
  if (!speechSupported()) return null;

  return (
    <button
      type="button"
      className={['speak-btn', className].filter(Boolean).join(' ')}
      title="朗读文字"
      onClick={() => speak(text, { manual: true })}
    >
      <span aria-hidden="true">🔊</span>
      <RubyText text={label} />
    </button>
  );
}
