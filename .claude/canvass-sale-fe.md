# Canvass sales: web

> Status: SHIPPED 2026-12-18 (`0cce9cc`). W1–W3 IMPLEMENTED 2026-12-17; see "As built". Master plan (decisions D1–D12, verification): `/.claude/canvass-sale-master-plan.md`. Code comments must not cite plan files.

## Web (`gudang-fe`)
- **W1.** Canvass Sales list and detail under the existing canvass menu, with Void (reason required, permission-gated).
- **W2.** Invoice list and detail and the Cash Deposit manifest handle a missing DO and show a "Canvass" tag. The cash deposit form shows the Canvass salesman's collections.
- **W3.** Visit drawer: notas with payment method, and "Habis di mobil" MSL rows. New movement types and permissions in constants and both locales.

## As built (2026-12-17)
- **W1:** third tab "Sales" on `/canvass` (`?tab=sales`, `/canvass-sales` redirects there) and `/canvass-sales/:id`. Void shows only with `CANVASS_SALE_VOID` and while the server says `voidable`; otherwise the page says what blocks it. After a refused void the page reloads the sale.
- **W2:** an invoice or manifest row without a delivery order shows a "Canvass" tag. `VISIT_COLLECTION_GONE` is translated and refreshes the picker, like an already-deposited row.
- **W3:** on canvass visits the Order section is titled Sales and lists nota no. and payment method; voided notas are tagged and struck through. Cash-sale money is tagged under Collection. `vanOut` rows read "Not in the van" / "Habis di mobil".
- **Verified:** unit tests, type-check, lint, and a signed-in browser run on a throwaway copy of the dev database (list, filter, detail, void, refused void, invoices, deposit manifest, visit drawer, stock movements; both locales; phone width). Not run: saving a deposit, AR Clearing.
- **Open:** a cash sale's invoice gets a due date when the customer has a TOP, as every applied invoice does (`dueDateExpr` in the backend).

**Tax rate (2026-12-18):** the detail view labels the tax with `totals.taxRate`, "Pajak (11%)", when there is tax.
