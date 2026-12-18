import { ApiError } from '@/types/api.type'

/** The visit-collection codes a Salesman or Canvass deposit save can return, and each message's i18n key. */
const VISIT_COLLECTION_ERRORS: Record<string, string> = {
  VISIT_COLLECTION_ALREADY_DEPOSITED: 'cashDeposits.errors.visitCollectionAlreadyDeposited',
  VISIT_COLLECTION_GONE: 'cashDeposits.errors.visitCollectionGone',
  VISIT_COLLECTION_NOT_DEPOSITABLE: 'cashDeposits.errors.visitCollectionNotDepositable',
  VISIT_COLLECTION_AMOUNT_MISMATCH: 'cashDeposits.errors.visitCollectionAmountMismatch',
  VISIT_COLLECTION_LINES_NOT_ALLOWED: 'cashDeposits.errors.visitCollectionLinesNotAllowed',
  VISIT_COLLECTION_DUPLICATE_LINE: 'cashDeposits.errors.visitCollectionDuplicateLine',
}

/** The codes this module knows, for tests. */
export const VISIT_COLLECTION_ERROR_CODES = Object.keys(VISIT_COLLECTION_ERRORS)

/**
 * Whether a save failed because a picked collection was deposited elsewhere, or
 * removed (its canvass sale was voided), meanwhile.
 */
export function isStalePick(e: unknown): boolean {
  return (
    e instanceof ApiError &&
    (e.code === 'VISIT_COLLECTION_ALREADY_DEPOSITED' || e.code === 'VISIT_COLLECTION_GONE')
  )
}

/**
 * Replaces an API error's message with its translation when the code is a visit-collection
 * code. Any other error is returned unchanged.
 */
export function translateVisitCollectionError(e: unknown, t: (key: string) => string): unknown {
  const key = e instanceof ApiError && e.code ? VISIT_COLLECTION_ERRORS[e.code] : undefined
  return key ? new Error(t(key)) : e
}
