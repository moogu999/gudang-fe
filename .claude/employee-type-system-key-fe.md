# Employee-Type System Key — Frontend Plan

**Status:** SHIPPED 2026-12-24 (`c786511`). §1, §2 and §5 built 2026-12-24. Type-check, lint and all unit tests pass. §3 and §4 are **dropped**: the user decided on 2026-12-24 to keep employee types out of the UI, and no master screen exists (`EmployeeTypesService` only has `list()`, for pickers).

The sales-team API's `EmployeeTypeRef` had no `systemKey`, so the BE now adds it to `api/sales_teams.yaml` (supervisor + member/candidate employees). `SalesTeamForm`'s supervisor validity check and the member mode labels read it. `EmployeeDetailView.typeIcon` uses the key for keyed types and falls back to the name only for the cosmetic Finance/Management icons. Master plan: `../../.claude/employee-type-system-key-master-plan.md` (decisions K1–K8). It needs BE phases 1–3, the `systemKey`/`typeKey` fields.

---

## 1. Types and constants

- `src/types/employeeType.type.ts` (or wherever `EmployeeType` lives): add `systemKey?: EmployeeTypeKey | null`. The field may be absent.
- `src/types/employee.type.ts`: the nested `employeeType` gets the same field.
- Device-binding row and salesman-target candidate/line types: add `typeKey?: EmployeeTypeKey | null`.
- `src/constants/employeeTypes.ts`: replace `EMPLOYEE_TYPE_NAMES` with:

```ts
export const EMPLOYEE_TYPE_KEYS = {
  SALESMAN: 'salesman',
  CANVASS: 'canvass',
  COLLECTOR: 'collector',
  DRIVER: 'driver',
  SALES_SUPERVISOR: 'sales_supervisor',
} as const
export type EmployeeTypeKey = (typeof EMPLOYEE_TYPE_KEYS)[keyof typeof EMPLOYEE_TYPE_KEYS]
export const isFieldTypeKey = (k?: string | null) => k === 'salesman' || k === 'canvass'
export const requiresSalesOrgKey = (k?: string | null) => k === 'salesman' || k === 'collector'
```

Rewrite the file's doc comment: types are now matched by system key, and renames are safe.

## 2. Call-site sweep

Remove `EMPLOYEE_TYPE_NAMES` everywhere; `type-check` then lists the leftovers.

| File | Today | Change |
|---|---|---|
| `views/employees/EmployeeDetailView.vue` | `usesDeviceBinding` / `requiresSalesOrg` from `selectedTypeName` | Keep a `selectedTypeKey` next to the selected type (from the type list already loaded for the type picker). `usesDeviceBinding = isFieldTypeKey(selectedTypeKey)`, `requiresSalesOrg = requiresSalesOrgKey(selectedTypeKey)`. The hard-coded `['Salesman','Collector']` goes away |
| `views/sales-teams/salesTeamHelpers.ts` (+ `SalesTeamForm.vue`, `SalesTeamMembersTab.vue`, `SalesTeamAddMemberDialog.vue`) | `find(et => et.name === SALES_SUPERVISOR)` | `et.systemKey === EMPLOYEE_TYPE_KEYS.SALES_SUPERVISOR` |
| `composables/useCanvassEmployeeFilter.ts` | Finds the Canvass id by name | By `systemKey` |
| `views/visit-rules/components/CheckSalesmanDrawer.vue` | Name filter | Key |
| `views/journey-plans/components/JourneyPlanAddVisitDialog.vue` | Name filter | Key |
| `views/device-binding/DeviceBindingView.vue:420` | Mode label from `typeName` | From `row.typeKey` |
| `views/sales-orders/SalesOrderForm.vue` | Type-name check | Key |
| `views/employees/EmployeesView.vue` | Uses `EmployeeTypesService` | Check: if it only builds a type filter by id, no change |

`menu.ts` and `router/index.ts` only contain "Canvass"/"Salesman" as **labels and route names**. Leave them.

## 3. Employee-type master screen

Find it via `EmployeeTypesService` (generic CRUD on `/gen/v1/employee-types`).

- Show a `Tag` "System" next to the name of keyed types, with the tooltip `employeeTypes.systemTagHint` ("Used by the application. It can be renamed but not deleted.").
- Hide or disable the delete action for keyed types. The BE also refuses with 409; show that error as the usual error toast.
- The edit dialog must not send `systemKey`. The BE ignores it anyway, but keep the payload clean.

## 4. i18n

Add `employeeTypes.systemTag` / `employeeTypes.systemTagHint` to `en-US.ts` and `id-ID.ts`, same keys, same order. id-ID: "Sistem" / "Dipakai oleh aplikasi. Bisa diganti nama, tapi tidak bisa dihapus."

## 5. Tests

- Update the specs that stub type lists by name to stub `systemKey`: `CheckSalesmanDrawer.spec.ts`, `WarehouseDialog.spec.ts`, sales-team helper specs, and employee detail specs.
- New: `isFieldTypeKey` / `requiresSalesOrgKey`; the master screen hides delete for keyed types.
- `npm run test:unit`, `npm run type-check`, `npm run lint`.

## 6. Verification

Covered by master plan §6. The key FE check is renaming Salesman/Canvass in the master screen and confirming that every picker and toggle above still behaves the same.
