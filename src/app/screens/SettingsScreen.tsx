import type { Size } from '../../core/types';
import type { Settings } from '../../storage/settings';
import { RubyText } from '../components/RubyText';
import { SpeakButton } from '../components/SpeakButton';
import './../styles/settings.css';

interface SettingsScreenProps {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onBack: () => void;
  onClearRecords: () => void;
}

const TIME_OPTIONS: Record<Size, number[]> = {
  3: [60, 90, 120, 180],
  4: [180, 300, 480, 600],
};

function labelFor(size: Size, seconds: number): string {
  if (size === 3) {
    if (seconds === 60) return '60 秒 · 冲刺';
    if (seconds === 90) return '90 秒 · 标准';
    if (seconds === 120) return '2 分钟 · 宽松';
    return `${Math.round(seconds / 60)} 分钟 · 慢慢想`;
  }
  if (seconds === 180) return '3 分钟';
  if (seconds === 300) return '5 分钟 · 标准';
  if (seconds === 480) return '8 分钟';
  return `${Math.round(seconds / 60)} 分钟`;
}

const SETTINGS_INTRO =
  '设置。可以调整每题的时限，也可以打开或关掉语音播报和拼音标注。';

export function SettingsScreen({ settings, onChange, onBack, onClearRecords }: SettingsScreenProps) {
  const clear = () => {
    if (window.confirm('清空所有练习记录？清空后无法恢复。')) onClearRecords();
  };

  return (
    <div className="app settings">
      <header className="records-top">
        <button className="icon-btn" type="button" aria-label="返回首页" onClick={onBack}>
          ←
        </button>
        <h1>
          <RubyText text="设置" />
        </h1>
        <SpeakButton text={SETTINGS_INTRO} />
      </header>

      <section className="card settings-block">
        <header>
          <h2>
            <RubyText text="语音和拼音" />
          </h2>
          <p>
            <RubyText text="给认字还不多的小朋友用。" />
          </p>
        </header>

        <div className="setting-rows">
          <div className="setting-row">
            <div>
              <h3>
                <RubyText text="语音播报" />
              </h3>
              <p>
                <RubyText text="读题目、提示和按钮，点「朗读」还能再听一次。" />
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.voice}
              aria-label="语音播报"
              className={`switch${settings.voice ? ' is-on' : ''}`}
              onClick={() => onChange({ voice: !settings.voice })}
            >
              <span />
            </button>
          </div>

          <div className="setting-row">
            <div>
              <h3>
                <RubyText text="拼音标注" />
              </h3>
              <p>
                <RubyText text="在汉字上方显示拼音，不认识的字可以照着读。" />
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.pinyin}
              aria-label="拼音标注"
              className={`switch${settings.pinyin ? ' is-on' : ''}`}
              onClick={() => onChange({ pinyin: !settings.pinyin })}
            >
              <span />
            </button>
          </div>
        </div>
      </section>

      <section className="card settings-block">
        <header>
          <h2>
            <RubyText text="3 × 3 每题时限" />
          </h2>
          <p>
            <RubyText text="闯关模式倒计时结束就算这题未完成。" />
          </p>
        </header>
        <div className="option-list">
          {TIME_OPTIONS[3].map((seconds) => (
            <button
              key={seconds}
              type="button"
              className={settings.limit3 === seconds ? 'active' : ''}
              aria-pressed={settings.limit3 === seconds}
              onClick={() => onChange({ limit3: seconds })}
            >
              <RubyText text={labelFor(3, seconds)} />
            </button>
          ))}
        </div>
        {!TIME_OPTIONS[3].includes(settings.limit3) && (
          <p className="settings-custom">
            <RubyText text={`当前：${settings.limit3} 秒`} />
          </p>
        )}
      </section>

      <section className="card settings-block">
        <header>
          <h2>
            <RubyText text="4 × 4 每题时限" />
          </h2>
          <p>
            <RubyText text="格子更多，给的时间也更长一些。" />
          </p>
        </header>
        <div className="option-list">
          {TIME_OPTIONS[4].map((seconds) => (
            <button
              key={seconds}
              type="button"
              className={settings.limit4 === seconds ? 'active' : ''}
              aria-pressed={settings.limit4 === seconds}
              onClick={() => onChange({ limit4: seconds })}
            >
              <RubyText text={labelFor(4, seconds)} />
            </button>
          ))}
        </div>
        {!TIME_OPTIONS[4].includes(settings.limit4) && (
          <p className="settings-custom">
            <RubyText text={`当前：${settings.limit4} 秒`} />
          </p>
        )}
      </section>

      <section className="card settings-note">
        <h2>
          <RubyText text="关于计时" />
        </h2>
        <p>
          <RubyText text="闯关模式每局 5 题，每题单独计时、单独计分；自由练习不限时，只记录你的用时和步数。切到后台或点暂停时，计时会停下来。" />
        </p>
      </section>

      <section className="card settings-block">
        <header>
          <h2>
            <RubyText text="数据" />
          </h2>
          <p>
            <RubyText text="记录只保存在这台设备的浏览器里，不会上传。" />
          </p>
        </header>
        <div className="settings-actions">
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => onChange({ limit3: 90, limit4: 300 })}
          >
            <RubyText text="恢复默认时限" />
          </button>
          <button className="btn btn-ghost danger" type="button" onClick={clear}>
            <RubyText text="清空练习记录" />
          </button>
        </div>
      </section>

      <p className="settings-version">
        <RubyText text="数字华容道 · 给小学生的练习版" />
      </p>
    </div>
  );
}

export default SettingsScreen;
