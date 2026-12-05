/**
 * 语音播报（浏览器内置 speechSynthesis）。
 *
 * 只需要中文朗读：优先挑中文语音，语速稍微放慢一点，适合小学生听。
 * 不支持语音的浏览器里所有函数都安全地什么都不做。
 */

const synthetic = typeof window !== 'undefined' && 'speechSynthesis' in window;

let enabled = true;
let cachedVoice: SpeechSynthesisVoice | null = null;

/** 当前浏览器能不能朗读。 */
export function speechSupported(): boolean {
  return synthetic;
}

/** 设置里的「语音播报」开关。 */
export function setVoiceEnabled(value: boolean): void {
  enabled = value;
  if (!enabled) stopSpeech();
}

export function isVoiceEnabled(): boolean {
  return enabled;
}

/** 停止正在朗读的内容。 */
export function stopSpeech(): void {
  if (!synthetic) return;
  window.speechSynthesis.cancel();
}

/** 朗读一段中文。会先停掉上一段，避免叠在一起。
 *
 * 默认受「语音播报」开关控制；点页面上那个 🔊 按钮时传 `manual: true`，
 * 即使自动播报关掉了，也照样读给孩子听。
 */
export function speak(text: string, options: { manual?: boolean } = {}): void {
  if (!synthetic) return;
  if (!enabled && options.manual !== true) return;
  const content = text.trim();
  if (!content) return;

  const synth = window.speechSynthesis;
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(content);
  utterance.lang = 'zh-CN';
  utterance.rate = 0.92;
  utterance.pitch = 1.02;

  const voice = pickChineseVoice();
  if (voice) utterance.voice = voice;

  synth.speak(utterance);
}

function pickChineseVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice) return cachedVoice;
  if (!synthetic) return null;

  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const chinese = voices.filter((voice) => /^zh/i.test(voice.lang));
  if (chinese.length === 0) return null;

  const preferred = ['Xiaoxiao', 'Xiaoyi', 'Yunxi', 'HiuGaai', 'Huihui', 'Kangkang'];
  cachedVoice =
    chinese.find((voice) => preferred.some((name) => voice.name.includes(name))) ??
    chinese.find((voice) => /zh[-_]CN/i.test(voice.lang)) ??
    chinese[0];
  return cachedVoice;
}

if (synthetic) {
  // 语音列表在不同浏览器里加载时机不一样，提前触发一次。
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    cachedVoice = null;
  });
}
