/** What the panel of the field offers, in minutes: from a quarter of an hour to a day of work. */
export const DURATIONS: readonly number[] = [15, 30, 45, 60, 90, 120, 180, 240, 480];

/** Minutes written the way the field writes them: 45 min, 2 h, 1 h 30 min (none: an empty text). */
export function formatDuration(minutes: number | null): string {
  if (minutes === null || Number.isNaN(minutes)) return '';
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

/**
 * A duration as people write it, in minutes: 90 (minutes), 1:30, 1 h 30 min, 1h30m, 1.5 h,
 * 2 hours. An empty text is `null`, and a text that is no duration is `NaN`, not a number.
 */
export function parseDuration(text: string): number | null {
  const value = text.trim().toLowerCase().replace(',', '.');
  if (value === '') return null;
  // Hours and minutes as on a clock: 1:30.
  const clock = /^(\d+):(\d{0,2})$/.exec(value);
  if (clock) {
    const minutes = Number(clock[2] || 0);
    return minutes < 60 ? Number(clock[1]) * 60 + minutes : NaN;
  }
  // Hours with a word that starts with h, then minutes with one that starts with m, or with none.
  const parts = /^(?:(\d+(?:\.\d+)?)\s*h[a-z]*)?\s*(?:(\d+)\s*(?:m[a-z]*)?)?$/.exec(value);
  if (!parts || (parts[1] === undefined && parts[2] === undefined)) return NaN;
  return Math.round(Number(parts[1] ?? 0) * 60) + Number(parts[2] ?? 0);
}
