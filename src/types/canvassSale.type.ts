import type { PinnedUom } from './pinnedUom.type'
import type { CanvassRef, CanvassSalesmanRef } from './canvassLoading.type'

export type CanvassSaleStatus = 'posted' | 'voided'
export type CanvassPaymentMethod = 'cash' | 'credit'

/** Why a sale can no longer be voided. */
export type CanvassVoidBlock = 'already_voided' | 'deposited' | 'collected' | 'settled' | 'returned'

export const CANVASS_VOID_BLOCKS: CanvassVoidBlock[] = [
  'already_voided',
  'deposited',
  'collected',
  'settled',
  'returned',
]

export interface CanvassSaleDiscount {
  promotionCode?: string | null
  discountType: string
  value: string
  amount: string
}

export interface CanvassSaleLine {
  productId: number
  productCode: string
  productName: string
  /** Decimal string, in the product's base UOM. */
  quantity: string
  pinnedUom?: PinnedUom
  /** Per base UOM; zero on a bonus. */
  price: string
  discount: string
  subAmount: string
  isBonus: boolean
  discounts: CanvassSaleDiscount[]
}

export interface CanvassSaleTotals {
  subtotalAmount: string
  /** Line and header discounts together. */
  discountAmount: string
  taxBaseAmount: string
  taxAmount: string
  /** Percentage it was priced with (`11`), also when `taxAmount` is zero. */
  taxRate: string
  totalAmount: string
}

export interface CanvassSaleRow {
  id: number
  clientId: string
  /** The nota and the invoice number. */
  no: string
  status: CanvassSaleStatus
  paymentMethod: CanvassPaymentMethod
  /** `YYYY-MM-DD`, in the business timezone. */
  saleDate: string
  soldAt: string
  totalAmount: string
  branch: CanvassRef
  customer: CanvassRef
  salesman: CanvassSalesmanRef
  visitId: number
  invoiceId: number
  salesOrderId: number
  salesOrderNo: string
}

/** The `/v1/canvass-sales/{id}` read model: the nota, with everything printed on it. */
export interface CanvassSale extends CanvassSaleRow {
  company: { name: string; address?: string | null; taxId?: string | null }
  customerAddress?: string | null
  customerPhone?: string | null
  van: CanvassRef
  lines: CanvassSaleLine[]
  headerDiscounts: CanvassSaleDiscount[]
  totals: CanvassSaleTotals
  /** Cash only. */
  cashReceived?: string
  changeAmount?: string
  /** Credit only. */
  termDays?: number
  dueDate?: string
  voidable: boolean
  voidBlockedBy?: CanvassVoidBlock
  voidedAt?: string
  voidedByName?: string
  voidReason?: string
}
