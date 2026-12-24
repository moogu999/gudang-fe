import type { TrackingTypeLite } from './trackingType.type'
import type { UomGroup } from './uomGroup.type'

export interface ProductLabelDefinitionLite {
  id: number
  name: string
}

export interface ProductLabelOptionLite {
  id: number
  value: string
}

export interface ProductLabelValue {
  id: number
  productId: number
  labelDefinitionId: number
  labelOptionId: number
  definition?: ProductLabelDefinitionLite
  option?: ProductLabelOptionLite
}

/**
 * Product entity
 *
 * Represents a product in the system with its basic information,
 * tracking configuration, and unit of measurement settings.
 */
export interface Product {
  id: number
  code: string
  name: string
  description?: string
  taxable: boolean
  trackingTypeId: number
  uomGroupId?: number
  createdAt: string
  updatedAt: string
  createdBy?: number

  // Relations
  trackingType?: TrackingTypeLite
  uomGroup?: UomGroup
  createdByUser?: {
    email: string
  }
  labels?: ProductLabelValue[]
}

/** A product as `/v1/products` returns it: with its assigned labels flattened. */
export interface ProductWithLabels {
  id: number
  code: string
  name: string
  uomGroup?: { id?: number; name: string }
  labels?: {
    id: number
    labelDefinitionId: number
    definitionName?: string
    labelOptionId: number
    optionValue?: string
  }[]
}

/**
 * DTO for creating a new Product
 */
export interface CreateProductDto {
  /** Omit it to have the server assign the next number-series code. */
  code?: string
  name: string
  description?: string
  taxable: boolean
  trackingTypeId: number
  uomGroupId?: number
  createdBy: number
}

/**
 * DTO for updating an existing Product
 */
export interface UpdateProductDto {
  code?: string
  name?: string
  description?: string
  taxable?: boolean
  trackingTypeId?: number
  uomGroupId?: number
  updatedBy: number
}
