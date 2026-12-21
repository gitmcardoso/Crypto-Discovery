/**
 * All demo data is anchored to a fixed snapshot time so renders are deterministic
 * and server/client output never diverges. Replace with real timestamps once the
 * FastAPI backend supplies them.
 */
export const DEMO_NOW = Date.UTC(2026, 11, 20, 14, 30, 0);

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export function minutesAgo(minutes: number): string {
  return new Date(DEMO_NOW - minutes * MINUTE).toISOString();
}

export function hoursAgo(hours: number): string {
  return new Date(DEMO_NOW - hours * HOUR).toISOString();
}

export function daysAgo(days: number): string {
  return new Date(DEMO_NOW - days * DAY).toISOString();
}
