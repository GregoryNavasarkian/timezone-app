/** Time-zone helpers built on the system clock and the built-in Intl API. */

export const localTimeZone: string = Intl.DateTimeFormat().resolvedOptions().timeZone

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone })
    return true
  } catch {
    return false
  }
}

export function formatTime(
  date: Date,
  timeZone: string,
  hour12: boolean,
  withSeconds = false
): string {
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    second: withSeconds ? '2-digit' : undefined,
    hour12
  }).format(date)
}

export function formatDate(date: Date, timeZone: string, long = false): string {
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    weekday: long ? 'long' : 'short',
    month: long ? 'long' : 'short',
    day: 'numeric',
    year: long ? 'numeric' : undefined
  }).format(date)
}

function zoneNamePart(
  date: Date,
  timeZone: string,
  style: Intl.DateTimeFormatOptions['timeZoneName'],
  locale?: string
): string | undefined {
  return new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: style })
    .formatToParts(date)
    .find((p) => p.type === 'timeZoneName')?.value
}

/** Short zone name such as "PST" or "GMT+1", depending on what the locale knows. */
export function zoneAbbreviation(date: Date, timeZone: string): string {
  return zoneNamePart(date, timeZone, 'short', 'en-US') ?? timeZone
}

/** Long zone name such as "Pacific Standard Time". */
export function zoneLongName(date: Date, timeZone: string): string {
  return zoneNamePart(date, timeZone, 'long') ?? timeZone
}

/** UTC offset of a zone at a given instant, in minutes (DST-aware). */
export function offsetMinutes(date: Date, timeZone: string): number {
  const value = zoneNamePart(date, timeZone, 'longOffset', 'en-US') ?? ''
  const match = value.match(/GMT([+-])(\d{1,2}):?(\d{2})?/)
  if (!match) return 0 // plain "GMT" means UTC+0
  const sign = match[1] === '-' ? -1 : 1
  return sign * (Number(match[2]) * 60 + Number(match[3] ?? 0))
}

/** "UTC+05:30", "UTC−08:00", "UTC±00:00". */
export function formatUtcOffset(minutes: number): string {
  const sign = minutes > 0 ? '+' : minutes < 0 ? '−' : '±'
  const abs = Math.abs(minutes)
  const h = String(Math.floor(abs / 60)).padStart(2, '0')
  const m = String(abs % 60).padStart(2, '0')
  return `UTC${sign}${h}:${m}`
}

/** Difference between a zone and local time: "8 hrs ahead", "3 hrs 30 min behind". */
export function describeDifference(date: Date, timeZone: string): string {
  const diff = offsetMinutes(date, timeZone) - offsetMinutes(date, localTimeZone)
  if (diff === 0) return 'Same time as local'
  const abs = Math.abs(diff)
  const hrs = Math.floor(abs / 60)
  const mins = abs % 60
  const parts: string[] = []
  if (hrs) parts.push(`${hrs} hr${hrs === 1 ? '' : 's'}`)
  if (mins) parts.push(`${mins} min`)
  return `${parts.join(' ')} ${diff > 0 ? 'ahead' : 'behind'}`
}

function calendarKey(date: Date, timeZone: string): string {
  // en-CA formats as YYYY-MM-DD, which compares cleanly as a string.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date)
}

/** "Today", "Tomorrow" or "Yesterday" relative to the local calendar day. */
export function relativeDay(date: Date, timeZone: string): string {
  const there = calendarKey(date, timeZone)
  const here = calendarKey(date, localTimeZone)
  if (there === here) return 'Today'
  return there > here ? 'Tomorrow' : 'Yesterday'
}

/** Values for <input type="date"> and <input type="time"> in local time. */
export function toLocalInputValues(date: Date): { date: string; time: string } {
  const pad = (n: number): string => String(n).padStart(2, '0')
  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`
  }
}

/** Parse local date/time input values into an instant. Returns null if incomplete. */
export function fromLocalInputValues(date: string, time: string): Date | null {
  if (!date || !time) return null
  // A date-time string without an offset is interpreted in the system's local zone.
  const result = new Date(`${date}T${time}`)
  return Number.isNaN(result.getTime()) ? null : result
}
