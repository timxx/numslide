import type { Size } from '../../core/types';
import type { Settings } from '../../storage/settings';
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
        <h1>设置</h1>
        <span style={{ width: 42 }} />
      </header>

      <section className="card settings-block">
        <header>
          <h2>3 × 3 每题时限</h2>
          <p>闯关模式倒计时结束就算这题未完成。</p>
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
              {labelFor(3, seconds)}
            </button>
          ))}
        </div>
        {!TIME_OPTIONS[3].includes(settings.limit3) && (
          <p className="settings-custom">当前：{settings.limit3} 秒</p>
        )}
      </section>

      <section className="card settings-block">
        <header>
          <h2>4 × 4 每题时限</h2>
          <p>格子更多，给的时间也更长一些。</p>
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
              {labelFor(4, seconds)}
            </button>
          ))}
        </div>
        {!TIME_OPTIONS[4].includes(settings.limit4) && (
          <p className="settings-custom">当前：{settings.limit4} 秒</p>
        )}
      </section>

      <section className="card settings-note">
        <h2>关于计时</h2>
        <p>
          闯关模式每局 5 题，每题单独计时、单独计分；自由练习不限时，只记录你的用时和步数。
          切到后台或点暂停时，计时会停下来。
        </p>
      </section>

      <section className="card settings-block">
        <header>
          <h2>数据</h2>
          <p>记录只保存在这台设备的浏览器里，不会上传。</p>
        </header>
        <div className="settings-actions">
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => onChange({ limit3: 90, limit4: 300 })}
          >
            恢复默认时限
          </button>
          <button className="btn btn-ghost danger" type="button" onClick={clear}>
            清空练习记录
          </button>
        </div>
      </section>

      <p className="settings-version">数字华容道 · 给小学生的练习版</p>
    </div>
  );
}

export default SettingsScreen;
