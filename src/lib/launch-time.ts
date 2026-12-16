/** Launch moment: 87 days and 2 hours before 2026-12-16T23:30:38Z. */
export const LAUNCHED_AT_MS = Date.parse("2026-09-20T21:30:38.000Z");

function plural(value: number, unit: string): string {
  return `${value} ${unit}${value === 1 ? "" : "s"}`;
}

export function formatLaunchElapsed(elapsedMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;
  return `${plural(days, "day")}, ${plural(hours, "hour")}, ${plural(minutes, "minute")}, ${plural(seconds, "second")}`;
}
