# Visit Tagihan (cash collection): web

> Status: SHIPPED 2026-12-11 (`5f074a2`). F1–F4 IMPLEMENTED 2026-12-10; unit/type/lint green; web E2E PASSED 2026-12-10 (results in the master plan §6). It comes after BE B1–B5 (`gudang-be/.claude/visit-collection-be.md`). Master plan: `/.claude/visit-collection-master-plan.md`.

Every string ships en-US + id-ID in the same change. Code comments must not cite plan files.

## F1. Customer TOP
- The customer form gets a Term of Payment picker over `payment_terms` (reuse the supplier form's picker). It's optional.
- Show it on the customer detail.
- Show `dueDate` on the invoice detail and in the AR outstanding list (business-tz date format).

## F2. Visit Rules
- Add the `collection` row (outlet activity, after Survey).
- Add the `optional` level label: en "Optional", id "Opsional".
- Grep for hardcoded level lists, colour maps and type unions (`'required' | 'recommended' | 'off'`) and extend every one.

## F3. Cash Deposit: Salesman manifest
- When the picked employee's type is Salesman, render the visit-collection manifest table: checkbox, visit date, customer, invoice no and amount (read-only).
- Ticked rows become lines with `visitCollectionId`. The ad-hoc table stays below it.
- The calc strip sums both.
- The edit/detail view shows the linked visit date.
- Map the BE 409 `VISIT_COLLECTION_ALREADY_DEPOSITED` to a toast in its own toast group.

## F4. Visit detail (supervisor)
- If the visit detail drawer exists, add a "Tagihan" section listing invoice no and amount, plus the total.

## As built (2026-12-10)

- **F1:** the Term of Payment picker sits on the customer form's **Credit** tab, under the credit limit. It offers active terms only, can be cleared, and `paymentTermId` is always sent (an update replaces the customer, so leaving it out would clear it). The detail page reuses the disabled form, so it shows there too. `CUSTOMER_PAYMENT_TERM_INVALID` is translated through `customerBranchErrors.ts`. The web has no standalone AR outstanding page: the due date shows as "Due {date}" under the invoice date in the AR Clearing invoice table, and as a Due Date field on the invoice detail (only when set).
- **F2:** `optional` was added to `VisitRuleLevel` and `VisitLevel`, to both label styles, and to the audit-line regex. The level selector now goes through `selectableLevels()`: a rule that allows Optional shows only its own levels (Optional / Off), and every other rule keeps the old Required / Recommended / Off row.
- **F3:** the picker handles `mode: visit_collection`. Rows are keyed by `visitCollectionId` (`candidateKey()`), because one invoice can come from two visits. The amount is read-only and fixed to `collectedAmount`. The table is paginated and searchable like the collector one, and nothing is ticked up front. Lines carry `visitCollectionId`. The saved-lines table gains a Visit date column when any line has one. Every `VISIT_COLLECTION_*` code is translated in `cashDepositErrors.ts`, and a 409 `VISIT_COLLECTION_ALREADY_DEPOSITED` also resets the picker. The toast uses the form's own `cashDepositForm` group.
- **F4:** the visit drawer has a Collection section (invoice no + date, amount, total). It shows when the visit has collections or `collectionLevel === 'optional'`.
