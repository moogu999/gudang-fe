/**
 * System keys of the employee types the application's logic depends on.
 *
 * `employee_types` is editable master data, so a type's name and id can't be
 * trusted: names get renamed and seeded ids differ between databases. The
 * backend assigns these keys through migrations and never accepts them from
 * the API, so match types by `systemKey` and treat the name as display only.
 * A type without a key is an ordinary user-defined one.
 */
export const EMPLOYEE_TYPE_KEYS = {
  SALESMAN: 'salesman',
  CANVASS: 'canvass',
  COLLECTOR: 'collector',
  DRIVER: 'driver',
  SALES_SUPERVISOR: 'sales_supervisor',
} as const

export type EmployeeTypeKey = (typeof EMPLOYEE_TYPE_KEYS)[keyof typeof EMPLOYEE_TYPE_KEYS]

/** Field-selling types: they bind a device, visit outlets and can join a sales team. */
export const isFieldTypeKey = (key?: string | null): boolean =>
  key === EMPLOYEE_TYPE_KEYS.SALESMAN || key === EMPLOYEE_TYPE_KEYS.CANVASS

/** Types whose employees must belong to a sales organization. */
export const requiresSalesOrgKey = (key?: string | null): boolean =>
  key === EMPLOYEE_TYPE_KEYS.SALESMAN || key === EMPLOYEE_TYPE_KEYS.COLLECTOR
