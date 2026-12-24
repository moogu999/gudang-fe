import { describe, expect, it } from 'vitest'
import { toApiDate } from './apiDate'

describe('toApiDate', () => {
  it('keeps the calendar day of a date picked at local midnight', () => {
    expect(toApiDate(new Date(2026, 11, 24))).toBe('2026-12-24')
  })

  it('keeps the calendar day late in the evening', () => {
    expect(toApiDate(new Date(2026, 11, 24, 23, 59))).toBe('2026-12-24')
  })

  it('returns null when there is no date', () => {
    expect(toApiDate(null)).toBeNull()
    expect(toApiDate(undefined)).toBeNull()
  })
})
