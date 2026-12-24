import dayjs from 'dayjs'

/**
 * Formats a picked date as the YYYY-MM-DD the API expects, using the user's calendar day.
 * `toISOString()` converts to UTC first, which lands a day early east of UTC.
 */
export function toApiDate(date: Date): string
export function toApiDate(date: Date | null | undefined): string | null
export function toApiDate(date: Date | null | undefined): string | null {
  return date ? dayjs(date).format('YYYY-MM-DD') : null
}
