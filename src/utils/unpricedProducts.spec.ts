import { describe, expect, it } from 'vitest'
import { ApiError } from '@/types/api.type'
import { unpricedProductNames } from './unpricedProducts'

const rows = [
  { productId: 1, product: { code: 'A', name: 'Kopi' } },
  { productId: 2, product: { code: 'B', name: 'Teh' } },
  { productId: 3 },
]

describe('unpricedProductNames', () => {
  it('names the products in the error, falling back to the id', () => {
    const error = new ApiError('', 422, 'SALES_ORDER_NO_PRICE', { items: { productIds: [2, 3] } })
    expect(unpricedProductNames(error, rows)).toBe('Teh, #3')
  })

  it('is empty when the error names none', () => {
    expect(unpricedProductNames(new ApiError(''), rows)).toBe('')
  })
})
