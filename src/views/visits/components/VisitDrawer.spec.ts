import { describe, it, expect, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import VisitDrawer from './VisitDrawer.vue'
import type { Visit, VisitDetail } from '@/types/visit.type'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: vi.fn() }) }))

const get = vi.fn()
const close = vi.fn()
vi.mock('@/services', () => ({
  VisitService: {
    get: (id: number) => get(id),
    close: (id: number, note: string) => close(id, note),
  },
}))

let permissions: number[] = []
vi.mock('@/stores', () => ({
  useAuthStore: () => ({ hasPermission: (id: number) => permissions.includes(id) }),
}))

function detail(overrides: Partial<Visit> = {}, extra: Partial<VisitDetail> = {}): VisitDetail {
  return {
    visit: {
      id: 5,
      clientId: 'c',
      branchId: 1,
      employeeId: 2,
      customerId: 9,
      date: '2026-11-19',
      mode: 'taking_order',
      planSequence: 1,
      status: 'completed',
      selfieRequired: true,
      stockCheckLevel: 'required',
      checkedInAt: '2026-11-19T01:05:00Z',
      checkedOutAt: '2026-11-19T01:40:00Z',
      checkInLatitude: -6.2,
      checkInLongitude: 106.8,
      outletLatitude: -6.201,
      outletLongitude: 106.801,
      checkOutLatitude: -6.2,
      checkOutLongitude: 106.8,
      distanceM: 320,
      radiusM: 150,
      withinRadius: false,
      radiusRuleLevel: 'required',
      receivedAt: '2026-11-19T01:06:00Z',
      ...overrides,
    },
    displayStatus: 'completed',
    durationMin: 35,
    employee: { id: 2, name: 'Budi', nip: 'N1' },
    team: { id: 3, name: 'Team A' },
    branch: { id: 1, name: 'Jakarta' },
    customer: { id: 9, code: 'C-1', name: 'Toko Maju' },
    outsideReason: { code: 'VOR-01', name: 'Weak GPS' },
    selfieUrl: '/uploads/a.jpg',
    stockCheck: [
      {
        surveyId: 1,
        surveyCode: 'SV-1',
        surveyName: 'Stock',
        surveyVersion: 2,
        items: [
          {
            productId: 1,
            productCode: 'P1',
            productName: 'Milk',
            available: true,
            storeQty: '4.0000',
            displayQty: null,
          },
        ],
      },
    ],
    collections: [],
    ...extra,
  }
}

const stubs = {
  Drawer: { template: '<div><slot /></div>' },
  Image: { template: '<img data-testid="drawer-selfie" />' },
  Message: { template: '<div><slot /></div>' },
  ProgressSpinner: true,
  Tag: { props: ['value'], template: '<span>{{ value }}</span>' },
  Button: {
    props: ['label'],
    emits: ['click'],
    template: '<button v-bind="$attrs" @click="$emit(\'click\')">{{ label }}</button>',
  },
  Dialog: {
    props: ['visible'],
    template: '<div v-if="visible" data-testid="close-dialog"><slot /><slot name="footer" /></div>',
  },
  Textarea: {
    props: ['modelValue'],
    emits: ['update:modelValue'],
    template:
      '<textarea data-testid="close-note" :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" />',
  },
  RouterLink: {
    props: ['to'],
    template: '<a v-bind="$attrs" :data-to="to.name + \'/\' + to.params.id"><slot /></a>',
  },
  BaseMap: {
    props: ['markers', 'circles'],
    template:
      '<div data-testid="base-map" :data-circles="circles.length" :data-markers="markers.length" />',
  },
}

async function mountDrawer(d: VisitDetail) {
  get.mockResolvedValue(d)
  const wrapper = mount(VisitDrawer, {
    props: { visitId: 5, toastGroup: 'g' },
    global: { stubs },
  })
  await flushPromises()
  return wrapper
}

describe('VisitDrawer', () => {
  it('draws the outlet, radius circle, check-in and check-out and groups the stock check', async () => {
    const w = await mountDrawer(detail())
    const map = w.get('[data-testid="base-map"]')
    expect(map.attributes('data-circles')).toBe('1')
    expect(map.attributes('data-markers')).toBe('3')
    expect(w.findAll('[data-testid="stock-group"]')).toHaveLength(1)
    expect(w.text()).toContain('Milk')
    expect(w.text()).toContain('VOR-01')
    expect(w.find('[data-testid="drawer-stock-missing"]').exists()).toBe(false)
  })

  it('lists the collected invoices with their total', async () => {
    const w = await mountDrawer(
      detail(
        { collectionLevel: 'optional' },
        {
          collections: [
            {
              id: 1,
              invoiceId: 10,
              invoiceNo: 'INV-1',
              invoiceDate: '2026-11-01',
              amount: '1500000.50',
            },
            {
              id: 2,
              invoiceId: 11,
              invoiceNo: 'INV-2',
              invoiceDate: '2026-11-02',
              amount: '250000',
            },
          ],
        },
      ),
    )
    expect(w.findAll('[data-testid="collection-row"]')).toHaveLength(2)
    expect(w.get('[data-testid="collection-total"]').text()).toBe('1,750,000.50')
  })

  it('says nothing was collected when the visit offered collection', async () => {
    const w = await mountDrawer(detail({ collectionLevel: 'optional' }))
    expect(w.find('[data-testid="drawer-no-collection"]').exists()).toBe(true)
  })

  it('hides the collection section when the rule was off', async () => {
    const w = await mountDrawer(detail({ collectionLevel: 'off' }))
    expect(w.find('[data-testid="drawer-no-collection"]').exists()).toBe(false)
    expect(w.find('[data-testid="drawer-collections"]').exists()).toBe(false)
  })

  it('flags a required stock check that was not done', async () => {
    const w = await mountDrawer(detail({}, { stockCheck: [] }))
    expect(w.find('[data-testid="drawer-stock-missing"]').exists()).toBe(true)
    expect(w.find('[data-testid="drawer-no-stock"]').exists()).toBe(true)
  })

  it('shows a skipped visit without map or selfie', async () => {
    const w = await mountDrawer(
      detail(
        { status: 'skipped', checkedInAt: null, skipNote: 'closed' },
        {
          displayStatus: 'skipped',
          skipReason: { code: 'SK-1', name: 'Shop closed' },
          outsideReason: null,
          stockCheck: [],
          selfieUrl: null,
        },
      ),
    )
    expect(w.find('[data-testid="base-map"]').exists()).toBe(false)
    expect(w.find('[data-testid="drawer-selfie"]').exists()).toBe(false)
    expect(w.text()).toContain('SK-1')
    expect(w.text()).toContain('closed')
    expect(w.find('[data-testid="drawer-stock-missing"]').exists()).toBe(false)
  })

  describe('closing a visit left open on an earlier day', () => {
    const open = () =>
      detail(
        { status: 'active', checkedOutAt: null, checkOutLatitude: null, checkOutLongitude: null },
        { displayStatus: 'not_checked_out', durationMin: null },
      )

    it('offers the close action only with VISIT_CLOSE', async () => {
      permissions = []
      let w = await mountDrawer(open())
      expect(w.find('[data-testid="drawer-close-hint"]').exists()).toBe(true)
      expect(w.find('[data-testid="close-visit"]').exists()).toBe(false)

      permissions = [187]
      w = await mountDrawer(open())
      expect(w.find('[data-testid="close-visit"]').exists()).toBe(true)
      w = await mountDrawer(detail())
      expect(w.find('[data-testid="drawer-close-hint"]').exists()).toBe(false)
    })

    it('requires a note, then closes and reports the change', async () => {
      permissions = [187]
      const w = await mountDrawer(open())
      await w.get('[data-testid="close-visit"]').trigger('click')
      await w.get('[data-testid="close-confirm"]').trigger('click')
      expect(close).not.toHaveBeenCalled()
      expect(w.text()).toContain('visits.close.noteRequired')

      close.mockResolvedValue({})
      get.mockResolvedValue(
        detail(
          {
            status: 'closed',
            checkedOutAt: null,
            closedAt: '2026-11-20T02:00:00Z',
            closeNote: 'Phone lost',
          },
          { displayStatus: 'closed', closedByName: 'Siti' },
        ),
      )
      await w.get('[data-testid="close-note"]').setValue('  Phone lost ')
      await w.get('[data-testid="close-confirm"]').trigger('click')
      await flushPromises()
      expect(close).toHaveBeenCalledWith(5, 'Phone lost')
      expect(w.emitted('changed')).toHaveLength(1)
      expect(w.find('[data-testid="close-dialog"]').exists()).toBe(false)
      expect(w.get('[data-testid="drawer-close-note"]').text()).toBe('Phone lost')
      expect(w.text()).toContain('Siti')
    })
  })

  describe('order section', () => {
    const orders = [
      { id: 11, no: 'SO-001', status: 'need_approval' as const, totalAmount: '1500000' },
      { id: 12, no: 'SO-002', status: 'approved' as const, totalAmount: '250000.5' },
    ]

    it('lists the orders with a link to the SO when allowed', async () => {
      permissions = [54]
      const w = await mountDrawer(detail({}, { orders }))
      const rows = w.findAll('[data-testid="order-row"]')
      expect(rows).toHaveLength(2)
      expect(rows[0]!.text()).toContain('salesOrders.status.need_approval')
      expect(rows[0]!.text()).toContain('1,500,000.00')
      const link = rows[0]!.get('[data-testid="order-link"]')
      expect(link.attributes('data-to')).toBe('SalesOrderDetail/11')
      expect(link.text()).toBe('SO-001')
      expect(w.find('[data-testid="drawer-no-order"]').exists()).toBe(false)
      expect(w.find('[data-testid="drawer-order-empty"]').exists()).toBe(false)
    })

    it('shows the SO no. as plain text without SO read permission', async () => {
      permissions = []
      const w = await mountDrawer(detail({}, { orders }))
      expect(w.find('[data-testid="order-link"]').exists()).toBe(false)
      expect(w.findAll('[data-testid="order-row"]')[1]!.text()).toContain('SO-002')
    })

    it('shows the no-order reason with its note', async () => {
      const w = await mountDrawer(
        detail(
          {},
          {
            orders: [],
            noOrder: {
              reasonCode: 'OTO-02',
              reasonName: 'Store closed',
              note: 'Owner away',
              at: '2026-11-19T01:30:00Z',
            },
          },
        ),
      )
      const box = w.get('[data-testid="drawer-no-order"]')
      expect(box.text()).toContain('visits.drawer.order.noOrder')
      expect(box.text()).toContain('OTO-02 · Store closed')
      expect(w.get('[data-testid="drawer-no-order-note"]').text()).toBe('Owner away')
      expect(w.find('[data-testid="drawer-orders"]').exists()).toBe(false)
    })

    it('shows a dash when there is neither, and hides the MSL list when empty', async () => {
      const w = await mountDrawer(detail())
      expect(w.find('[data-testid="drawer-order-empty"]').exists()).toBe(true)
      expect(w.find('[data-testid="drawer-msl-reasons"]').exists()).toBe(false)
    })

    it('lists the must-sell items not sold with their reasons', async () => {
      const w = await mountDrawer(
        detail(
          {},
          {
            orders,
            mslReasons: [
              {
                productId: 1,
                productCode: 'P-01',
                productName: 'Teh Botol',
                reasonCode: 'MSL-01',
                reasonName: 'Overstock',
              },
              {
                productId: 2,
                productCode: 'P-02',
                productName: 'Kopi',
                reasonCode: 'MSL-03',
                reasonName: 'Other',
                note: 'Price too high',
              },
            ],
          },
        ),
      )
      const rows = w.findAll('[data-testid="msl-reason-row"]')
      expect(rows).toHaveLength(2)
      expect(rows[0]!.text()).toContain('P-01')
      expect(rows[0]!.text()).toContain('MSL-01 · Overstock')
      expect(rows[1]!.text()).toContain('Price too high')
    })

    it('lists canvass notas with their payment method, a voided one marked', async () => {
      permissions = [189]
      const sale = (id: number, paymentMethod: 'cash' | 'credit', status: 'posted' | 'voided') => ({
        id: id + 10,
        no: `SO-${id}`,
        status: 'applied' as const,
        totalAmount: '1000',
        canvassSale: { id, no: `CV-${id}`, paymentMethod, status },
      })
      const w = await mountDrawer(
        detail(
          { mode: 'canvass' },
          { orders: [sale(1, 'cash', 'posted'), sale(2, 'credit', 'voided')] },
        ),
      )
      const rows = w.findAll('[data-testid="order-row"]')
      const link = rows[0]!.get('[data-testid="sale-link"]')
      expect(link.attributes('data-to')).toBe('CanvassSaleDetail/1')
      expect(link.text()).toBe('CV-1')
      expect(rows[0]!.text()).toContain('canvassSales.payment.cash')
      expect(rows[0]!.text()).not.toContain('salesOrders.status')
      expect(rows[0]!.text()).not.toContain('canvassSales.status.voided')
      expect(rows[1]!.text()).toContain('canvassSales.payment.credit')
      expect(rows[1]!.text()).toContain('canvassSales.status.voided')
      expect(w.text()).toContain('visits.drawer.order.notaNo')

      permissions = []
      const plain = await mountDrawer(
        detail({ mode: 'canvass' }, { orders: [sale(1, 'cash', 'posted')] }),
      )
      expect(plain.find('[data-testid="sale-link"]').exists()).toBe(false)
      expect(plain.text()).toContain('CV-1')
    })

    it('says a must-sell item was not in the van instead of a reason', async () => {
      const w = await mountDrawer(
        detail(
          { mode: 'canvass' },
          {
            mslReasons: [
              { productId: 1, productCode: 'P-01', productName: 'Teh Botol', vanOut: true },
            ],
          },
        ),
      )
      const row = w.get('[data-testid="msl-reason-row"]')
      expect(row.get('[data-testid="msl-van-out"]').text()).toBe('visits.drawer.order.vanOut')
      expect(row.text()).not.toContain('undefined')
      expect(row.text()).not.toContain('·')
    })

    it('tags the money of a cash sale among the collections', async () => {
      const row = { invoiceDate: '2026-11-19', amount: '1000' }
      const w = await mountDrawer(
        detail(
          { mode: 'canvass' },
          {
            collections: [
              { ...row, id: 1, invoiceId: 1, invoiceNo: 'CV-1', source: 'cash_sale' },
              { ...row, id: 2, invoiceId: 2, invoiceNo: 'CV-0', source: 'collection' },
            ],
          },
        ),
      )
      const rows = w.findAll('[data-testid="collection-row"]')
      expect(rows[0]!.find('[data-testid="cash-sale-tag"]').exists()).toBe(true)
      expect(rows[1]!.find('[data-testid="cash-sale-tag"]').exists()).toBe(false)
    })
  })
})
