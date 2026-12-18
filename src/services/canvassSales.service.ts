import ApiService from './api'
import type { CanvassSale } from '@/types/canvassSale.type'
import { API_ENDPOINTS } from '@/constants/api'
import { createListQueryAdapter } from './listQueryAdapter'

/** Canvass Sales (Penjualan Kanvas): notas sold from a van, reviewed and voided by the office. */
export class CanvassSalesService {
  static readonly toListQuery = createListQueryAdapter([
    'status',
    'paymentMethod',
    'branchId',
    'salesmanId',
    'customerId',
    'dateFrom',
    'dateTo',
  ])

  static async get(id: number): Promise<CanvassSale> {
    return ApiService.get<CanvassSale>(API_ENDPOINTS.CANVASS_SALE_BY_ID(id))
  }

  /** Puts the stock back in the van and cancels the invoice. Needs CANVASS_SALE_VOID. */
  static async void(id: number, reason: string): Promise<CanvassSale> {
    return ApiService.post<CanvassSale>(API_ENDPOINTS.CANVASS_SALE_VOID(id), { reason })
  }
}
