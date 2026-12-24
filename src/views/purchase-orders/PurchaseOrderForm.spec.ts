import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { ref } from 'vue'
import PrimeVue from 'primevue/config'
import PurchaseOrderForm from './PurchaseOrderForm.vue'
import DialogMode from '@/constants/dialogMode'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({ t: (key: string) => key, locale: { value: 'en-US' } }),
}))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: vi.fn() }) }))
vi.mock('primevue/useconfirm', () => ({ useConfirm: () => ({ require: vi.fn() }) }))
vi.mock('primevue/toast', () => ({ default: { template: '<div />' } }))
vi.mock('primevue/confirmdialog', () => ({ default: { template: '<div />' } }))
vi.mock('@/composables', () => ({
  useNumberSeries: () => ({
    codeMode: ref('auto'),
    previewCode: ref(''),
    seriesId: ref(null),
    loading: ref(false),
    hasDefaultSeries: ref(true),
  }),
}))
vi.mock('@/stores/auth', () => ({
  useAuthStore: () => ({ branchIds: [1], primaryBranchId: 1 }),
}))

const page = (data: object[]) => ({ data, meta: { total: data.length, limit: 10, offset: 0 } })

// The real supplier service, over a stubbed transport: what matters is the request sent.
const apiGet = vi.fn()
vi.mock('@/services/api', () => ({ default: { get: (url: string) => apiGet(url) } }))
vi.mock('@/services', async () => ({
  GenericQueryBuilder: (await import('@/services/genericQueryBuilder')).GenericQueryBuilder,
  SuppliersService: (await import('@/services/suppliers.service')).SuppliersService,
  PaymentTermsService: { list: async () => page([]) },
  BranchesService: { list: async () => page([]) },
  PurchaseOrdersService: {},
  PurchaseOrderHeadersService: {
    getById: async () => ({
      id: 9,
      no: 'PO-9',
      status: 'draft',
      branchId: 1,
      supplierId: 3,
      paymentTermId: 1,
      orderDate: '2026-12-01',
    }),
  },
  PurchaseOrderDetailsService: { list: async () => page([]) },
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

async function mountForm(mode: DialogMode.ADD | DialogMode.EDIT) {
  const w = mount(PurchaseOrderForm, {
    props: { mode, purchaseOrderId: mode === DialogMode.ADD ? undefined : 9 },
    global: {
      plugins: [PrimeVue],
      stubs: { ApprovalTimeline: true, ApprovalActionBar: true, PurchaseOrderDetailsTable: true },
    },
  })
  await flushPromises()
  return w
}

describe('PurchaseOrderForm supplier picker', () => {
  beforeEach(() => {
    apiGet.mockReset()
    apiGet.mockImplementation(async (url: string) =>
      url.endsWith('/3') ? { id: 3, name: 'Gangnam', isActive: false } : page([]),
    )
  })

  it('asks for active suppliers only', async () => {
    await mountForm(DialogMode.ADD)
    const url = apiGet.mock.calls.map(([u]) => u as string).find((u) => u.includes('?'))!
    expect(new URLSearchParams(url.split('?')[1]).get('isActive')).toBe('true')
  })

  it('still shows the saved supplier after it was deactivated', async () => {
    const w = await mountForm(DialogMode.EDIT)
    const supplier = w
      .findAllComponents({ name: 'InfiniteSelect' })
      .find((c) => c.attributes('id') === 'supplierId')!
    expect(supplier.text()).toContain('Gangnam')
  })
})
