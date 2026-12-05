function toClock(totalSeconds: number): string {
  const seconds = Math.max(0, totalSeconds);
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

/** Elapsed time, rounded down to whole seconds. */
export function formatDuration(ms: number): string {
  return toClock(Math.floor(Math.max(0, ms) / 1000));
}

/** Remaining time, rounded up so the clock starts at the full limit. */
export function formatCountdown(ms: number): string {
  return toClock(Math.ceil(Math.max(0, ms) / 1000));
}
