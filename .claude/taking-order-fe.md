# Taking Order (TO mode): web

> Status: PLANNED 2026-12-11. W1 IMPLEMENTED + live-checked 2026-12-12, uncommitted. It comes after BE B3's `GET /v1/visits/{id}` additions (`gudang-be/.claude/taking-order-be.md`). Master plan: `/.claude/taking-order-master-plan.md` (D13).

Code comments must not cite plan files. Strings go in both `en-US` and `id-ID`. No `dark:` variants.

## W1. Visit drawer: orders and reasons
- **`types/visit.type.ts`:** the visit detail gains:
  - `orders: { id, no, status, totalAmount }[]`
  - `noOrder: { reasonCode, reasonName, note?, at } | null`
  - `mslReasons: { productId, productCode, productName, reasonCode, reasonName, note? }[]`
  - All three are optional when absent.
- **`views/visits/components/VisitDrawer.vue`:** a new "Order" section after the activities.
  - **Orders:** each row has the SO no. (a router link to the SO detail), the status tag (the existing SO status severity map), and the total (`formatCurrency`).
  - **No orders:** "Tidak order" with the reason "{code} · {name}", the note, and the time in the business tz.
  - **Neither:** a muted "—".
  - **MSL tidak terjual:** a sub-list (product code + name, reason, note), hidden when empty.
- **i18n:** `visits.drawer.order.*`.
- **Tests:** extend `VisitDrawer.spec.ts` for the orders, no-order and MSL-reasons cases and the empty state.
- **Checks:** `npm run test:unit`, type-check, lint.

## As built
- `VisitDetail` gains optional `orders`, `noOrder` and `mslReasons` (`VisitOrder`, `VisitNoOrder`, `VisitMslReason`); an order's `status` is the shared `SalesOrderStatus`.
- No shared SO severity map existed (each SO view has its own), so `orderStatusSeverity` in `visitHelpers.ts` copies the SO list's one.
- The Order section comes after Collection. The SO no. links to `SalesOrderDetail` only with `SALES_ORDER_READ`; otherwise it's plain text. Totals use the drawer's `moneyText`, statuses the `salesOrders.status.*` labels.
- When a visit has orders, they win over a no-order reason (the server clears the reason on order create anyway).
- The MSL table reuses `visits.drawer.product` / `visits.drawer.reason`; the note sits under the reason.
- Link color is `text-(--p-primary-color)`. Tailwind here has no `primary` color, so `text-primary*` classes (used by many existing links) render the default text color.
- i18n: `visits.drawer.order.{title,no,status,total,noOrder,mslNotSold}` in both locales.
- Tests: 5 new `VisitDrawer.spec.ts` cases (orders + link, no permission, no-order with note, empty state with MSL hidden, MSL reasons). Unit (1226), type-check and lint green.
- Live check 2026-12-12 (admin, both locales): SQL fixture visits 287–289 (SOs 40/42 linked + 2 MSL reasons, an OTO-06 no-order with a note, an empty one). All three cases rendered, the SO link opened `/sales-orders/40`. Fixtures reverted, servers stopped by PID.
