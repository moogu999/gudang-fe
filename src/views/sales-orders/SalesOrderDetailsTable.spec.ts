import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import InputNumber from 'primevue/inputnumber'
import SalesOrderDetailsTable from './SalesOrderDetailsTable.vue'
import DialogMode from '@/constants/dialogMode'
import type { ChoiceOffer, LineBonus, SalesOrderDetailRow } from '@/types'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({ t: (key: string) => key, locale: { value: 'en-US' } }),
}))
vi.mock('@/services', () => ({ ProductsService: { list: vi.fn() } }))

globalThis.matchMedia ??= (() => ({
  matches: false,
  addEventListener() {},
  removeEventListener() {},
})) as unknown as typeof matchMedia

function line(id: string, overrides: Partial<SalesOrderDetailRow> = {}): SalesOrderDetailRow {
  return {
    _localId: id,
    productId: 1,
    product: { id: 1, code: `P-${id}`, name: `Product ${id}` } as SalesOrderDetailRow['product'],
    quantity: 5,
    price: 1000,
    discount: 0,
    _discounts: [],
    _bonuses: [],
    _choiceOffers: [],
    _choicePicks: {},
    _manualDiscounts: [],
    ...overrides,
  }
}

function bonus(code: string, overrides: Partial<LineBonus> = {}): LineBonus {
  return {
    promotionId: 9,
    promotionCode: 'PRM-9',
    promotionDescription: 'Buy 5 get 1',
    bonusProductId: 70,
    bonusProductCode: code,
    bonusProductName: `Bonus ${code}`,
    qty: '2.0000',
    ...overrides,
  }
}

const pinnedUom = {
  uomGroupId: 1,
  levels: [
    { levelOrder: 1, uomId: 1, symbol: 'CTN', qtyPerParent: null },
    { levelOrder: 2, uomId: 2, symbol: 'PCS', qtyPerParent: 12 },
  ],
} as unknown as LineBonus['pinnedUom']

const offer: ChoiceOffer = {
  promotionId: 11,
  promotionCode: 'PRM-11',
  promotionDescription: '',
  pickableCount: 1,
  pool: [
    { productId: 80, productCode: 'C-80', productName: 'Choice 80', bonusAmount: '3' },
    { productId: 81, productCode: 'C-81', productName: 'Choice 81', bonusAmount: '3' },
  ],
}

function mountTable(props: Record<string, unknown> = {}) {
  return mount(SalesOrderDetailsTable, {
    props: { modelValue: [], mode: DialogMode.VIEW, ...props },
    global: {
      plugins: [PrimeVue],
      stubs: { InfiniteSelect: true, ManualDiscountEditor: true },
    },
  })
}
type Wrapper = ReturnType<typeof mountTable>

const COLUMNS = { no: 0, code: 2, name: 3, qty: 4, price: 5, gross: 6, sub: 8, tax: 10 }
const rows = (w: Wrapper) =>
  w
    .findAll('tbody > tr')
    .filter((tr) => tr.element.querySelectorAll(':scope > td').length > 1)
    .map((tr) => tr.findAll(':scope > td').map((td) => td.text()))
const codes = (w: Wrapper) => rows(w).map((cells) => cells[COLUMNS.code])

describe('SalesOrderDetailsTable bonus rows', () => {
  beforeEach(() => vi.clearAllMocks())

  it('shows a bonus as its own zero-priced row under its line', () => {
    const w = mountTable({
      modelValue: [line('a', { _bonuses: [bonus('B-1')] }), line('b')],
    })
    expect(codes(w)).toEqual(['P-a', 'B-1', 'P-b'])
    const cells = rows(w)[1]
    expect(cells[COLUMNS.name]).toContain('Bonus B-1')
    expect(cells[COLUMNS.name]).toContain('salesOrders.details.bonus')
    expect(cells[COLUMNS.name]).toContain('PRM-9')
    expect(cells[COLUMNS.qty]).toBe('2')
    for (const col of [COLUMNS.price, COLUMNS.gross, COLUMNS.sub, COLUMNS.tax]) {
      expect(cells[col]).toBe('0.00')
    }
    // Numbering counts order lines only.
    expect(rows(w).map((c) => c[COLUMNS.no])).toEqual(['1', '', '2'])
  })

  it('shows whole-invoice bonuses after the lines', () => {
    const w = mountTable({ modelValue: [line('a'), line('b')], headerBonuses: [bonus('H-1')] })
    expect(codes(w)).toEqual(['P-a', 'P-b', 'H-1'])
    expect(rows(w)[2][COLUMNS.name]).toContain('salesOrders.details.invoiceBonus')
  })

  it("shows the quantity in the bonus product's units", () => {
    const w = mountTable({
      modelValue: [line('a', { _bonuses: [bonus('B-1', { qty: '14', pinnedUom })] })],
    })
    expect(rows(w)[1][COLUMNS.qty]).toContain('1 / 2')
    expect(rows(w)[1][COLUMNS.qty]).toContain('CTN / PCS')
  })

  it('shows picked choices as rows, for a line and for the invoice', () => {
    const w = mountTable({
      modelValue: [line('a', { _choiceOffers: [offer], _choicePicks: { 11: [81] } })],
      headerChoiceOffers: [offer],
      headerChoicePicks: { 11: [80] },
    })
    expect(codes(w)).toEqual(['P-a', 'C-81', 'C-80'])
  })

  it('shows a picked item in its own units', () => {
    const pool = [{ ...offer.pool[0], bonusAmount: '14', pinnedUom }]
    const w = mountTable({
      headerChoiceOffers: [{ ...offer, pool }],
      headerChoicePicks: { 11: [80] },
    })
    expect(rows(w)[0][COLUMNS.qty]).toContain('1 / 2')
    expect(rows(w)[0][COLUMNS.qty]).toContain('CTN / PCS')
  })

  it('never hands bonus rows to the form', async () => {
    const w = mountTable({
      mode: DialogMode.EDIT,
      modelValue: [line('a', { _bonuses: [bonus('B-1')] }), line('b')],
      headerBonuses: [bonus('H-1')],
    })
    await flushPromises()
    const trash = w.findAll('button').filter((b) => b.find('.pi-trash').exists())
    expect(trash, 'bonus rows have no delete button').toHaveLength(2)

    await trash[0].trigger('click')

    const emitted = w.emitted('update:modelValue')!.at(-1)![0] as SalesOrderDetailRow[]
    expect(emitted.map((r) => r._localId)).toEqual(['b'])
    expect(codes(w).slice(0, 2)).toEqual(['P-b', 'H-1'])
  })

  // The table component stores what is being typed by row position.
  it('keeps the values being typed on their line when bonus rows come and go above it', async () => {
    const w = mountTable({ mode: DialogMode.EDIT, modelValue: [line('a'), line('b')] })
    await flushPromises()
    await w.findAll('.p-datatable-row-editor-init')[1].trigger('click')
    await flushPromises()
    // Line b's editor, then the empty new-item line's.
    const typed = () => w.findAllComponents(InputNumber).map((c) => c.props('modelValue'))
    w.findAllComponents(InputNumber)[0].vm.$emit('update:modelValue', 42)
    await flushPromises()
    expect(typed()).toEqual([42, undefined])

    await w.setProps({
      modelValue: [line('a', { _bonuses: [bonus('B-1'), bonus('B-2')] }), line('b')],
    })
    await flushPromises()
    expect(codes(w).slice(0, 3)).toEqual(['P-a', 'B-1', 'B-2'])
    expect(typed()).toEqual([42, undefined])

    await w.setProps({ modelValue: [line('a'), line('b')] })
    await flushPromises()
    expect(typed()).toEqual([42, undefined])

    await w.find('.p-datatable-row-editor-save').trigger('click')
    const emitted = w.emitted('update:modelValue')!.at(-1)![0] as SalesOrderDetailRow[]
    expect(emitted.map((r) => [r._localId, r.quantity])).toEqual([
      ['a', 5],
      ['b', 42],
    ])
  })
})
