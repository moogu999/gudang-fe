import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { ref } from 'vue'
import PrimeVue from 'primevue/config'
import Select from 'primevue/select'
import Form from '@primevue/forms/form'
import GoodsReceiptForm from './GoodsReceiptForm.vue'
import DialogMode from '@/constants/dialogMode'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({ t: (key: string) => key, locale: { value: 'en-US' } }),
}))
vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }) }))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: vi.fn() }) }))
vi.mock('primevue/useconfirm', () => ({ useConfirm: () => ({ require: vi.fn() }) }))
vi.mock('primevue/toast', () => ({ default: { template: '<div />' } }))
vi.mock('primevue/confirmdialog', () => ({ default: { template: '<div />' } }))
vi.mock('@/composables', () => ({
  useNumberSeries: () => ({
    codeMode: ref('auto'),
    previewCode: ref(''),
    loading: ref(false),
    hasDefaultSeries: ref(true),
  }),
}))

const auth = { branchIds: [] as number[], primaryBranchId: null as number | null }
vi.mock('@/stores/auth', () => ({ useAuthStore: () => auth }))

const page = (data: object[]) => ({ data, meta: { total: data.length, limit: 10, offset: 0 } })

const listWarehouses = vi.fn()
const listPurchaseOrders = vi.fn()
const listPurchaseOrderDetails = vi.fn()
const getReceipt = vi.fn()
const listSuppliers = vi.fn()
vi.mock('@/services', async () => ({
  GenericQueryBuilder: (await import('@/services/genericQueryBuilder')).GenericQueryBuilder,
  WarehousesService: { list: (q: string) => listWarehouses(q) },
  BranchesService: {
    list: async (q: string) => {
      const id = Number(new URLSearchParams(q).get('filterValue'))
      return page([{ id, name: `Branch ${id}` }])
    },
  },
  SuppliersService: { listForSelect: (q: string) => listSuppliers(q), get: vi.fn() },
  GoodsReceiptsService: {
    get: () => getReceipt(),
    listAvailablePurchaseOrders: (q: string) => listPurchaseOrders(q),
  },
  PurchaseOrderHeadersService: { getById: vi.fn() },
  PurchaseOrderDetailsService: { list: () => listPurchaseOrderDetails() },
  TaxConfigurationService: { get: async () => ({ percentage: '11' }) },
  commonSuccessToast: vi.fn(),
  commonErrorToast: vi.fn(),
}))

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver
globalThis.matchMedia ??= (() => ({
  matches: false,
  addEventListener() {},
  removeEventListener() {},
})) as unknown as typeof matchMedia

const PO = {
  id: 50,
  no: 'PO-50',
  supplierId: 3,
  supplierName: 'Zurich',
  branchId: 1,
  orderDate: '2026-12-01',
  totalAmount: '1000',
}
const PO_LINE = {
  id: 500,
  productId: 7,
  product: { code: 'P7', name: 'Product 7' },
  quantity: '10',
  receivedQuantity: '0',
  taxBaseAmount: '1000',
  price: '100',
}

async function mountForm(mode: DialogMode = DialogMode.ADD) {
  const w = mount(GoodsReceiptForm, {
    props: {
      mode: mode as DialogMode.ADD,
      goodsReceiptId: mode === DialogMode.ADD ? undefined : 9,
    },
    global: {
      plugins: [PrimeVue],
      stubs: {
        ApprovalTimeline: true,
        ApprovalActionBar: true,
        GoodsReceiptDetailsTable: true,
        PurchaseOrderReceiptLinesTable: true,
      },
    },
  })
  await flushPromises()
  return w
}
type Wrapper = Awaited<ReturnType<typeof mountForm>>

const selects = (w: Wrapper) => w.findAllComponents({ name: 'InfiniteSelect' })
const byId = (w: Wrapper, id: string) => selects(w).find((c) => c.attributes('id') === id)!
const poPicker = (w: Wrapper) =>
  selects(w).find((c) => typeof c.props('optionLabel') === 'function')!

async function pick(select: ReturnType<typeof byId>, value: number) {
  const inner = select.findComponent(Select).vm as unknown as { writeValue(v: number): void }
  inner.writeValue(value)
  await flushPromises()
}

const warehouseValue = (w: Wrapper) =>
  (
    w.findComponent(Form).vm as unknown as {
      getFieldState(name: string): { value?: number } | undefined
    }
  ).getFieldState('warehouseId')?.value

/** The filters of the last warehouse request, as `{ kind: 'regular', branch_id: '1' }`. */
function lastWarehouseFilters() {
  const params = new URLSearchParams(listWarehouses.mock.lastCall![0] as string)
  const values = params.getAll('filterValue')
  return Object.fromEntries(params.getAll('filterBy').map((by, i) => [by, values[i]]))
}
const lastPoBranch = () =>
  new URLSearchParams(listPurchaseOrders.mock.lastCall![0] as string).get('branchId')

describe('GoodsReceiptForm branch scope', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    auth.branchIds = [1, 2]
    auth.primaryBranchId = 1
    listSuppliers.mockResolvedValue(page([]))
    listWarehouses.mockResolvedValue(page([{ id: 10, name: 'WT 001' }]))
    listPurchaseOrders.mockResolvedValue(page([PO]))
    listPurchaseOrderDetails.mockResolvedValue(page([PO_LINE]))
  })

  it('offers the only branch of a single-branch user', async () => {
    auth.branchIds = [4]
    const w = await mountForm()
    expect(byId(w, 'branchId')).toBeUndefined()
    expect(lastWarehouseFilters()).toEqual({ kind: 'regular', branch_id: '4' })
    expect(lastPoBranch()).toBe('4')
  })

  it('starts on the primary branch of a multi-branch user', async () => {
    const w = await mountForm()
    expect(lastWarehouseFilters()).toEqual({ kind: 'regular', branch_id: '1' })
    expect(lastPoBranch()).toBe('1')
    expect(byId(w, 'warehouseId').props('disabled')).toBe(false)
  })

  it.each([
    ['the user has no branch', []],
    ['no branch is picked yet', [1, 2]],
  ])('disables the warehouse and the purchase order when %s', async (_, branchIds) => {
    auth.branchIds = branchIds
    auth.primaryBranchId = null
    const w = await mountForm()
    for (const select of [byId(w, 'warehouseId'), poPicker(w)]) {
      expect(select.props('disabled')).toBe(true)
      expect(select.props('placeholder')).toBe('goodsReceipts.labels.selectBranchFirst')
    }
  })

  it('clears the warehouse, the purchase order and its lines when the branch changes', async () => {
    const w = await mountForm()
    await pick(byId(w, 'warehouseId'), 10)
    await pick(poPicker(w), 50)
    expect(warehouseValue(w)).toBe(10)
    const lines = w.findComponent({ name: 'PurchaseOrderReceiptLinesTable' })
    expect(lines.props('modelValue')).toHaveLength(1)

    await pick(byId(w, 'branchId'), 2)

    expect(warehouseValue(w)).toBeUndefined()
    expect(byId(w, 'warehouseId').findComponent(Select).vm.$data).toMatchObject({
      d_value: undefined,
    })
    expect(poPicker(w).props('modelValue')).toBeUndefined()
    const manualLines = w.findComponent({ name: 'GoodsReceiptDetailsTable' })
    expect(manualLines.props('modelValue')).toEqual([])
    expect(lastWarehouseFilters()).toEqual({ kind: 'regular', branch_id: '2' })
    expect(lastPoBranch()).toBe('2')
  })

  it('keeps the choices when the same branch is picked again', async () => {
    const w = await mountForm()
    await pick(byId(w, 'warehouseId'), 10)
    await pick(byId(w, 'branchId'), 1)
    expect(warehouseValue(w)).toBe(10)
  })

  it('ignores purchase order lines that arrive after the branch changed', async () => {
    let deliver!: (v: object) => void
    listPurchaseOrderDetails.mockReturnValue(new Promise((resolve) => (deliver = resolve)))
    const w = await mountForm()
    await pick(poPicker(w), 50)
    await pick(byId(w, 'branchId'), 2)
    deliver(page([PO_LINE]))
    await flushPromises()
    const manualLines = w.findComponent({ name: 'GoodsReceiptDetailsTable' })
    expect(manualLines.props('modelValue')).toEqual([])
  })

  it('lists active suppliers only', async () => {
    await mountForm()
    const params = new URLSearchParams(listSuppliers.mock.lastCall![0] as string)
    expect(params.get('filterBy')).toBe('isActive')
    expect(params.get('filterValue')).toBe('true')
  })

  // The active list is empty here, as when the order's supplier was deactivated since.
  it("shows the purchase order's supplier even if inactive, and drops it with the order", async () => {
    const w = await mountForm()
    await pick(poPicker(w), 50)
    expect(byId(w, 'supplierId').text()).toContain('Zurich')

    await pick(byId(w, 'branchId'), 2)

    expect(byId(w, 'supplierId').props('modelValue')).toBeUndefined()
    expect(byId(w, 'supplierId').text()).not.toContain('Zurich')
  })

  it('filters by the saved branch when editing', async () => {
    getReceipt.mockResolvedValue({
      id: 9,
      no: 'GR-9',
      status: 'draft',
      branchId: 2,
      warehouseId: 30,
      warehouseName: 'WT 003',
      receiptDate: '2026-12-01',
      arrivalType: 'regular',
      subtotalAmount: '0',
      taxAmount: '0',
      totalAmount: '0',
      details: [],
    })
    const w = await mountForm(DialogMode.EDIT)
    expect(lastWarehouseFilters()).toEqual({ kind: 'regular', branch_id: '2' })
    expect(byId(w, 'warehouseId').props('disabled')).toBe(false)
    expect(byId(w, 'warehouseId').text()).toContain('WT 003')
  })
})
