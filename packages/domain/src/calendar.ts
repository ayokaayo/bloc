import type { IsoDate, Shift } from "./types.ts"

/** Shift start and length in hours. N starts at 23:00 and ends at 07:00 the next day. */
export const SHIFT_TIME: Record<Shift, { start: number; hours: number }> = {
  M: { start: 7, hours: 8 },
  T: { start: 15, hours: 8 },
  N: { start: 23, hours: 8 },
}

const DAY_MS = 86_400_000

function toUtc(date: IsoDate): number {
  const [y, m, d] = date.split("-").map(Number)
  return Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1)
}

function fromUtc(ms: number): IsoDate {
  return new Date(ms).toISOString().slice(0, 10)
}

export function addDays(date: IsoDate, n: number): IsoDate {
  return fromUtc(toUtc(date) + n * DAY_MS)
}

/** Every date of a month, such as daysOf("2027-01"). */
export function daysOf(month: string): IsoDate[] {
  const first = `${month}-01`
  const days: IsoDate[] = []
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) days.push(d)
  return days
}

/** 0 is Monday, 6 is Sunday. */
export function weekday(date: IsoDate): number {
  return (new Date(toUtc(date)).getUTCDay() + 6) % 7
}

export function isWeekend(date: IsoDate): boolean {
  return weekday(date) >= 5
}

/** The month's days split into Monday-to-Sunday weeks, as day indexes. The first and last may be partial. */
export function weeksOf(days: IsoDate[]): number[][] {
  const weeks: number[][] = []
  days.forEach((date, i) => {
    if (i === 0 || weekday(date) === 0) weeks.push([])
    weeks[weeks.length - 1]?.push(i)
  })
  return weeks
}

/** Weekends (Saturday and Sunday) wholly inside the month, as pairs of day indexes. */
export function weekendsOf(days: IsoDate[]): [number, number][] {
  const out: [number, number][] = []
  days.forEach((date, i) => {
    if (weekday(date) === 5 && i + 1 < days.length) out.push([i, i + 1])
  })
  return out
}

/** A shift as an interval in hours from the month's first midnight. */
export function interval(dayIndex: number, shift: Shift): { start: number; end: number } {
  const t = SHIFT_TIME[shift]
  const start = dayIndex * 24 + t.start
  return { start, end: start + t.hours }
}
