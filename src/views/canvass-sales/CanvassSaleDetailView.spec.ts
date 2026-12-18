import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import CanvassSaleDetailView from './CanvassSaleDetailView.vue'
import { PERMISSIONS } from '@/constants/permissions'
import { ApiError } from '@/types/api.type'
import type { CanvassSale } from '@/types/canvassSale.type'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
const add = vi.fn()
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add }) }))
vi.mock('vue-router', () => ({
  useRoute: () => ({ params: { id: '7' } }),
  useRouter: () => ({ back: vi.fn() }),
  RouterLink: {
    props: ['to'],
    template: '<a :data-to="to.name"><slot /></a>',
  },
}))

const get = vi.fn()
const voidSale = vi.fn()
vi.mock('@/services', () => ({
  CanvassSalesService: {
    get: (id: number) => get(id),
    void: (id: number, reason: string) => voidSale(id, reason),
  },
}))

let permissions: number[] = []
vi.mock('@/stores', () => ({
  useAuthStore: () => ({ hasPermission: (id: number) => permissions.includes(id) }),
}))

function sale(overrides: Partial<CanvassSale> = {}): CanvassSale {
  return {
    id: 7,
    clientId: 'c',
    no: 'CV-KS021-261205-002',
    status: 'posted',
    paymentMethod: 'cash',
    saleDate: '2026-12-05',
    soldAt: '2026-12-05T02:00:00Z',
    totalAmount: '90000.00',
    branch: { id: 1, name: 'Jakarta' },
    customer: { id: 9, code: 'C-1', name: 'Toko Maju' },
    salesman: { id: 2, name: 'Budi', nip: 'KS021' },
    visitId: 5,
    invoiceId: 31,
    salesOrderId: 32,
    salesOrderNo: 'SO-001',
    company: { name: 'PT Maju' },
    van: { id: 3, code: 'V1', name: 'Van 1' },
    lines: [
      {
        productId: 1,
        productCode: 'P1',
        productName: 'Teh',
        quantity: '10',
        price: '10000.00',
        discount: '10000.00',
        subAmount: '90000.00',
        isBonus: false,
        discounts: [
          {
            promotionCode: 'PR-1',
            discountType: 'percentage',
            value: '10.0000',
            amount: '10000.00',
          },
        ],
      },
      {
        productId: 1,
        productCode: 'P1',
        productName: 'Teh',
        quantity: '1',
        price: '0.00',
        discount: '0.00',
        subAmount: '0.00',
        isBonus: true,
        discounts: [],
      },
    ],
    headerDiscounts: [],
    totals: {
      subtotalAmount: '100000.00',
      discountAmount: '10000.00',
      taxBaseAmount: '81081.08',
      taxAmount: '8918.92',
      taxRate: '11',
      totalAmount: '90000.00',
    },
    cashReceived: '100000.00',
    changeAmount: '10000.00',
    voidable: true,
    ...overrides,
  }
}

const stubs = {
  Toast: true,
  ProgressSpinner: true,
  ResponsiveCard: { template: '<div><slot name="content" /></div>' },
  Message: { template: '<div v-bind="$attrs"><slot /></div>' },
  Tag: { props: ['value'], template: '<span>{{ value }}</span>' },
  Button: {
    props: ['label'],
    emits: ['click'],
    template: '<button @click="$emit(\'click\')">{{ label }}</button>',
  },
  Dialog: {
    props: ['visible'],
    template: '<div v-if="visible"><slot /><slot name="footer" /></div>',
  },
  Textarea: {
    props: ['modelValue'],
    emits: ['update:modelValue'],
    template:
      '<textarea :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" />',
  },
}

async function mountView(s: CanvassSale) {
  get.mockResolvedValue(s)
  const wrapper = mount(CanvassSaleDetailView, { global: { stubs } })
  await flushPromises()
  return wrapper
}

describe('CanvassSaleDetailView', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    permissions = [PERMISSIONS.CANVASS_SALE_VOID]
  })

  it('shows every line, the bonus apart, and the cash and change', async () => {
    const w = await mountView(sale())
    const lines = w.findAll('[data-testid="sale-line"]')
    expect(lines).toHaveLength(2)
    expect(lines[0]!.text()).toContain('PR-1 (10%)')
    expect(lines[1]!.text()).toContain('canvassSales.labels.bonus')
    const totals = w.get('[data-testid="sale-totals"]').text()
    expect(totals).toContain('90,000.00')
    expect(totals).toContain('canvassSales.fields.taxAtRate')
    expect(totals).toContain('canvassSales.fields.cashReceived')
    expect(w.text()).not.toContain('canvassSales.fields.dueDate')
  })

  it('shows the due date instead of cash on a credit sale', async () => {
    const w = await mountView(
      sale({
        paymentMethod: 'credit',
        cashReceived: undefined,
        changeAmount: undefined,
        termDays: 14,
        dueDate: '2026-12-19',
      }),
    )
    expect(w.text()).toContain('2026-12-19')
    expect(w.text()).not.toContain('canvassSales.fields.cashReceived')
  })

  it('links to the invoice, order and visit only with their permissions', async () => {
    let w = await mountView(sale())
    expect(w.findAll('a')).toHaveLength(0)
    permissions = [PERMISSIONS.INVOICE_READ, PERMISSIONS.SALES_ORDER_READ, PERMISSIONS.VISIT_READ]
    w = await mountView(sale())
    expect(w.findAll('a').map((a) => a.attributes('data-to'))).toEqual([
      'InvoiceDetail',
      'SalesOrderDetail',
      'Visits',
    ])
  })

  it('offers Void only with the permission, and says why when it is blocked', async () => {
    permissions = []
    let w = await mountView(sale())
    expect(w.find('[data-testid="void-sale"]').exists()).toBe(false)

    permissions = [PERMISSIONS.CANVASS_SALE_VOID]
    w = await mountView(sale({ voidable: false, voidBlockedBy: 'deposited' }))
    expect(w.find('[data-testid="void-sale"]').exists()).toBe(false)
    expect(w.get('[data-testid="void-blocked"]').text()).toBe('canvassSales.voidBlocked.deposited')
  })

  it('requires a reason, then voids and shows the voided sale', async () => {
    const w = await mountView(sale())
    await w.get('[data-testid="void-sale"]').trigger('click')
    await w.get('[data-testid="void-reason"]').setValue('   ')
    await w.get('[data-testid="void-confirm"]').trigger('click')
    expect(voidSale).not.toHaveBeenCalled()
    expect(w.text()).toContain('canvass.errors.voidReasonRequired')

    voidSale.mockResolvedValue(
      sale({
        status: 'voided',
        voidable: false,
        voidBlockedBy: 'already_voided',
        voidReason: 'Wrong outlet',
      }),
    )
    await w.get('[data-testid="void-reason"]').setValue(' Wrong outlet ')
    await w.get('[data-testid="void-confirm"]').trigger('click')
    await flushPromises()
    expect(voidSale).toHaveBeenCalledWith(7, 'Wrong outlet')
    expect(w.find('[data-testid="void-dialog"]').exists()).toBe(false)
    expect(w.get('[data-testid="void-reason-text"]').text()).toBe('Wrong outlet')
    expect(w.find('[data-testid="void-sale"]').exists()).toBe(false)
  })

  it('reports why a void was refused and reloads the sale', async () => {
    const w = await mountView(sale())
    await w.get('[data-testid="void-sale"]').trigger('click')
    await w.get('[data-testid="void-reason"]').setValue('Wrong outlet')
    voidSale.mockRejectedValue(
      new ApiError('x', 409, 'CANVASS_SALE_NOT_VOIDABLE', { items: { reason: 'collected' } }),
    )
    get.mockResolvedValue(sale({ voidable: false, voidBlockedBy: 'collected' }))
    await w.get('[data-testid="void-confirm"]').trigger('click')
    await flushPromises()
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({ detail: 'canvassSales.voidBlocked.collected' }),
    )
    expect(w.find('[data-testid="void-dialog"]').exists()).toBe(false)
    expect(w.find('[data-testid="void-blocked"]').exists()).toBe(true)
  })
})
