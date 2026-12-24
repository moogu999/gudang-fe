import { describe, expect, it } from 'vitest'
import { EMPLOYEE_TYPE_KEYS, isFieldTypeKey, requiresSalesOrgKey } from './employeeTypes'

describe('employee type keys', () => {
  it('treats Salesman and Canvass as field types', () => {
    expect(isFieldTypeKey(EMPLOYEE_TYPE_KEYS.SALESMAN)).toBe(true)
    expect(isFieldTypeKey(EMPLOYEE_TYPE_KEYS.CANVASS)).toBe(true)
    for (const key of ['collector', 'driver', 'sales_supervisor', null, undefined, '']) {
      expect(isFieldTypeKey(key)).toBe(false)
    }
  })

  it('requires a sales org for Salesman and Collector only', () => {
    expect(requiresSalesOrgKey(EMPLOYEE_TYPE_KEYS.SALESMAN)).toBe(true)
    expect(requiresSalesOrgKey(EMPLOYEE_TYPE_KEYS.COLLECTOR)).toBe(true)
    for (const key of ['canvass', 'driver', 'sales_supervisor', null, undefined]) {
      expect(requiresSalesOrgKey(key)).toBe(false)
    }
  })

  it('ignores type names', () => {
    expect(isFieldTypeKey('Salesman')).toBe(false)
    expect(requiresSalesOrgKey('Collector')).toBe(false)
  })
})
