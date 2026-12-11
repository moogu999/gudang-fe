import { describe, it, expect } from 'vitest'
import { ApiError } from '@/types/api.type'
import enUS from '@/i18n/locales/en-US'
import idID from '@/i18n/locales/id-ID'
import {
  VISIT_COLLECTION_ERROR_CODES,
  isAlreadyDeposited,
  translateVisitCollectionError,
} from './cashDepositErrors'

const t = (key: string) => `t:${key}`

function lookup(messages: unknown, key: string): unknown {
  return key.split('.').reduce<unknown>((acc, k) => {
    return acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[k] : undefined
  }, messages)
}

describe('translateVisitCollectionError', () => {
  it('translates every known code, with a message in both locales', () => {
    for (const code of VISIT_COLLECTION_ERROR_CODES) {
      const out = translateVisitCollectionError(new ApiError('raw', 400, code), t)
      expect(out).toBeInstanceOf(Error)
      const key = (out as Error).message.replace(/^t:/, '')
      expect(typeof lookup(enUS, key)).toBe('string')
      expect(typeof lookup(idID, key)).toBe('string')
    }
  })

  it('passes unknown codes and plain errors through', () => {
    const unknown = new ApiError('raw', 400, 'SOMETHING_ELSE')
    expect(translateVisitCollectionError(unknown, t)).toBe(unknown)
    const plain = new Error('boom')
    expect(translateVisitCollectionError(plain, t)).toBe(plain)
  })

  it('spots the already-deposited conflict', () => {
    expect(isAlreadyDeposited(new ApiError('x', 409, 'VISIT_COLLECTION_ALREADY_DEPOSITED'))).toBe(
      true,
    )
    expect(isAlreadyDeposited(new ApiError('x', 409, 'CASH_DEPOSIT_NO_DUPLICATE'))).toBe(false)
  })
})
