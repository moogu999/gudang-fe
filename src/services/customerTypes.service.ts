import ApiService from './api'
import type { Base } from '@/types/api.type'
import type { CustomerType } from '@/types/customer.type'
import { API_ENDPOINTS } from '@/constants/api'

export class CustomerTypesService {
  private static readonly BASE_URL = API_ENDPOINTS.GEN_CUSTOMER_TYPES

  static async list(queryString?: string): Promise<Base<CustomerType>> {
    const url = queryString ? `${this.BASE_URL}?${queryString}` : this.BASE_URL
    return ApiService.get<Base<CustomerType>>(url)
  }
}
