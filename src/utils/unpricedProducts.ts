import type { ApiError } from '@/types/api.type'

type Row = { productId?: number; product?: { code: string; name: string } }

/** Names the products a SALES_ORDER_NO_PRICE error refers to, for a message. */
export function unpricedProductNames(error: ApiError, rows: Row[]): string {
  const ids = (error.details?.items as { productIds?: number[] } | undefined)?.productIds ?? []
  return ids
    .map((id) => rows.find((row) => row.productId === id)?.product?.name ?? `#${id}`)
    .join(', ')
}
