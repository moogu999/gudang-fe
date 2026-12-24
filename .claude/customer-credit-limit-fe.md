# Customer Credit Limit: Web Frontend

**Status:** SHIPPED 2026-12-08 (`a8fdb1a`). FE IMPLEMENTED 2026-12-08 (unit/type/lint green; web E2E passed 2026-12-08). As-built notes in §8. Depends on the BE doc (`gudang-be/.claude/customer-credit-limit-be.md`).

Master plan: `/.claude/customer-credit-limit-master-plan.md`. Decisions and the exposure formula live there. Code comments must not cite plan files or decision ids.

## 1. Types, constants, services
- **`src/types/customer.type.ts`:**
  - add `creditLimit?: string | null` to `Customer` (`:145-213`) and to `CreateCustomerV1Dto` (`:303-344`);
  - `UpdateCustomerV1Dto` is an `Omit` of it, so it inherits the field;
  - an absent key means no limit, because Go omits nil.
- **`src/constants/permissions.ts`:** `CUSTOMER_CREDIT_LIMIT_WRITE: 188`.
- **`src/constants/api.ts`:** `AR_CREDIT_EXPOSURE: '/v1/ar-outstanding/credit-exposure'`.
- **`src/services/arOutstanding.service.ts`:** `creditExposure(customerId, excludeSalesOrderId?)`, returning a new `CreditExposure` type:
  - `creditLimit?`, `openAr`, `pendingOrders`, `undelivered`, `unappliedCash`, `exposure`, `remaining?` (all strings);
  - `action: 'approval' | 'block'`;
  - `creditApprovalFlowConfigured: boolean`.
  - Never send `_v` cache keys for this call; it is uncached on the server.
- **Sales order config types and service (`salesOrderConfig.service.ts`):** add `creditLimitAction` and `creditLimitApprovalFlowId?: number | null`.
- **`src/types/salesOrder.type.ts`:** remove `creditLimitApproval` from the create and update DTOs if they carry it, and stop sending it from the SO form's DTO builder. Keep it on the read type (`:127`).

## 2. Customer form: Credit tab (`views/customers/CustomerForm.vue`)
**Tab.** Add `<Tab value="credit">` after `operational` (`:5-11`), and a matching `<TabPanel value="credit">` that copies the `banking`/`operational` panel shape (`:601-639`): a `ResponsiveCard`, an `h2` header, and a `px-4 pb-4 sm:px-6` content wrapper.

**Credit limit field** (the field-row pattern of `:529-540`):
- `InputNumber` with `v-model="formData.creditLimit"`, `:locale`, `:min="0"`, `:min-fraction-digits="0"`, `:max-fraction-digits="2"`, and `:use-grouping="true"`. It is nullable, and clearing it leaves `null`.
- Help text: `customers.credit.limitHelp` ("Leave empty for no limit. 0 means cash sales only.").
- Error: `<small class="text-red-500">` on `errors.creditLimit`.
- Disabled when `disabled` (detail view) **or** the user lacks `CUSTOMER_CREDIT_LIMIT_WRITE`. In that second case show a small note, `customers.credit.noPermission`.

**Form state:**
- `formData.creditLimit: number | null`;
- the watch fill (`:848-911`) uses `customer.creditLimit != null ? parseFloat(...) : null`;
- `buildDto()` (`:1061-1142`) sends `creditLimit: formData.creditLimit == null ? null : formData.creditLimit.toFixed(2)`. **Always send it**: update overwrites the full row, and the BE compares the value with the stored one.
- **Validation:** in `validateFull()` (`:1038`) add a negative check (which the InputNumber min mostly prevents).
- Add `creditLimit: 'credit'` to `errorSection` (`:1147-1160`) and `credit: 'customers.sections.credit'` to `sectionLabelKey` (`:1162-1167`).

**Exposure summary.** Shown in edit and detail mode only, when the customer has an id:
- load it with `ArOutstandingService.creditExposure(id)` when the tab is first activated, plus a small refresh button;
- show a read-only grid: Open AR, Pending orders, Undelivered invoices, Unapplied cash (shown as −), **Exposure**, **Remaining**;
- Remaining is red when negative and "—" when there is no limit;
- format with the same local `formatCurrency` (`Intl.NumberFormat`, 2 decimals) pattern other views copy;
- a caption explains the formula: `customers.credit.exposureHelp`;
- if the request fails (for example missing permission), hide the summary silently and keep the input usable.

## 3. Customers list (`views/customers/CustomersView.vue`)
- Add a **Credit limit** column after currency (`:241-334`): right-aligned and formatted, "—" when absent.
- It reads `creditLimit` from `/gen/v1/customers` (the BE adds it to the generic schema).
- It is not sortable unless the generic schema whitelists it; unknown sort fields return 400.

## 4. Sales Order Config (`views/sales-order-configs/SalesOrderConfigsView.vue`)
- Add a **Credit limit action** `SelectButton` with Approval / Block:
  - bind it to a local `ref` synced from the loaded config, not to a programmatic form-state write (that doesn't update SelectButton visually);
  - an empty value means `approval`.
- Add a **Credit limit approval flow** picker, shown only when the action is Approval:
  - reuse the component and options source the page already uses for `approvalFlowId`;
  - clearable;
  - help text: `salesOrderConfigs.creditLimitFlowHelp` ("Over-limit orders go to this flow instead of the normal one. If empty, over-limit orders are only warned.").
- Help for Block: "Over-limit orders can't be approved; they can still be saved as draft."
- Send both fields in the upsert DTO.

## 5. Sales Order form (`views/sales-orders/SalesOrderForm.vue`)
**Credit panel:**
- It sits under the customer picker, after `:262`.
- It loads when `currentCustomerId` changes, next to the existing `CustomersService.getById` watch (`:1084-1097`). It calls `creditExposure(customerId, mode === EDIT ? soId : undefined)`.
- It is hidden when:
  - there is no customer;
  - the customer has no limit (`creditLimit` absent);
  - the SO is a return;
  - `isCash` is on.
- It shows Credit limit, Exposure, and **Remaining after this order** = `remaining − currentTotal`. The total is the reactive total the Summary box (`:408-447`) already computes. Make the panel a small component, `components/SalesOrderCreditPanel.vue`, with props `exposure` and `total`, to keep the form lean and testable.
- When remaining after this order < 0, show a `Message`:
  - `action === 'block'` → severity error: `salesOrders.credit.willBlock` ("Over the credit limit. This order can't be approved, only saved as draft.");
  - `action === 'approval'` with a flow configured → severity warn: `salesOrders.credit.willRoute` ("Over the credit limit. This order will be sent for credit-limit approval.");
  - `action === 'approval'` with no flow → severity warn: `salesOrders.credit.overLimit` ("Over the credit limit.").
- The panel is advisory only. The server decides.

**VIEW mode:** when `creditLimitApproval` is true, render a `Tag` next to the status tag (`:18-23`): `salesOrders.credit.approvalTag` ("Credit limit approval"), severity warn.

**Errors:** the save error handler maps code `CREDIT_LIMIT_EXCEEDED` (422) to a toast `salesOrders.credit.exceededError` that shows the server message. After a successful save as `need_approval`, the existing post-save flow is unchanged.

## 6. i18n (`src/i18n/locales/en-US.ts` and `id-ID.ts`, both in the same change)
- `customers.sections.credit`: Credit / Kredit.
- `customers.credit.*`: `title`, `limit`, `limitHelp`, `noPermission`, `exposureTitle`, `openAr`, `pendingOrders`, `undelivered`, `unappliedCash`, `exposure`, `remaining`, `exposureHelp`, `unlimited`.
- `customers.columns.creditLimit`.
- `salesOrderConfigs.creditLimitAction`, `creditLimitActionApproval`, `creditLimitActionBlock`, `creditLimitFlow`, `creditLimitFlowHelp`, `creditLimitBlockHelp`.
- `salesOrders.credit.*`: `title`, `limit`, `exposure`, `remainingAfter`, `willRoute`, `willBlock`, `overLimit`, `approvalTag`, `exceededError`.
- The permission label for 188, if the roles UI keeps client-side labels.
- Copy says Customer / Pelanggan, never Outlet. Indonesian terms: "Limit kredit", "Sisa limit", "Piutang terbuka", "Order tertunda", "Faktur belum terkirim", "Kas belum dialokasikan".

## 7. Specs
- **`CustomerForm` spec:**
  - the Credit tab renders;
  - the input is disabled without 188 and enabled with it;
  - null round-trips as `creditLimit: null` in the DTO and a value as a 2-decimal string;
  - the error jumps to the Credit tab.
- **`SalesOrderCreditPanel` spec:**
  - remaining-after math;
  - hidden when there is no limit;
  - error message in block mode, warn in approval mode with a flow, plain warn with no flow.
- **`SalesOrderConfigsView`:** the flow picker is hidden in Block mode.
- **Commands:** `npm run test:unit`, `npm run type-check`, `npm run lint`.

## 8. As built (2026-12-08)
Everything in §1–§7 is built. Where the build differs from the text above:
- **Nullable fields are `null`.** Per the BE as-built notes, `creditLimit` / `remaining` come back as `null`, not absent. The types are `string | null` and the code tests `== null`.
- **The `CreditExposure` / `CreditLimitAction` types live in `src/types/arClearing.type.ts`** (next to the other AR ledger types) and are exported from the barrel.
- **The SO config editor is `SalesOrderConfigDialog.vue`, not the view.** The SelectButton and credit-flow picker are in the dialog. The flow row uses `v-show`, so a picked flow survives a toggle to Block and is still sent (the BE ignores it in Block mode). The list view also gained a Credit limit action tag column.
- **i18n key placement** follows the existing nesting: `salesOrderConfigs.fields.creditLimitAction|creditLimitFlow` and `salesOrderConfigs.labels.creditLimitActionApproval|creditLimitActionBlock|noCreditLimitFlow|creditLimitFlowHint|creditLimitBlockHint`. Also added `customers.validation.creditLimitNegative` and `customers.messages.creditLimitForbidden|creditLimitInvalid`.
- **Customer write error codes** (`CUSTOMER_CREDIT_LIMIT_FORBIDDEN|_NEGATIVE|_INVALID`) are translated through the existing `utils/customerBranchErrors.ts` map, which the customer create/edit views already use.
- **The negative-limit check runs on draft saves too**, not only in `validateFull()`.
- **The customers list column is sortable** (the generic CRUD allows any model column).
- **SO credit panel** lives at `views/sales-orders/components/SalesOrderCreditPanel.vue`. It is shown in ADD/EDIT only (VIEW gets the tag instead), hidden for returns and while `isCash` is ticked, and a late exposure response for a previous customer is dropped. After a 422 `CREDIT_LIMIT_EXCEEDED` the toast stays 5 s and the exposure is reloaded.
- **The SO request DTOs never carried `creditLimitApproval`**, so nothing was removed there.
- **No client-side permission labels** exist for the roles UI, so nothing was added for 188.
- **Specs:** `SalesOrderCreditPanel.spec.ts` (8), `CustomerForm.spec.ts` (8, the first spec for that form), `SalesOrderConfigDialog.spec.ts` (3). Full suite 1200/1200, `type-check` and `lint` green.

## Verification (Playwright, both locales)
1. As admin, open a customer, go to the Credit tab, set 50,000,000, save, and reload. The value persists and the exposure summary matches the API.
2. As a user without 188, the input is disabled and an ordinary edit on another tab still saves.
3. The customers list shows the column, with "—" for a customer without a limit.
4. On the SO config, toggle Approval/Block. The flow picker shows and hides, and the setting persists after reload.
5. On a new SO for the limited customer, add lines past the remaining amount and check the message for each mode:
   - **approval with a flow:** the save gives `need_approval` and VIEW shows the Credit limit approval tag;
   - **approval with no flow:** the save goes through as before;
   - **block:** the save gives a 422 toast, and saving as draft works.
6. No raw i18n keys and no console errors.
7. **Cleanup:**
   - delete the fixtures;
   - stop the dev servers by port PID;
   - run `graphify update .` from the repo root.
