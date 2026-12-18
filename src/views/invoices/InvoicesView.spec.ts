import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, type VNode } from 'vue'
import InvoicesView from './InvoicesView.vue'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: vi.fn() }) }))
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn() }),
  RouterLink: { props: ['to'], template: '<a :data-id="to.params.id"><slot /></a>' },
}))
const list = vi.fn()
vi.mock('@/services', () => ({
  InvoicesService: { list: () => list() },
  commonErrorToast: vi.fn(),
}))

// Renders each Column's #body slot per row, which a template-only stub can't.
const DataTable = defineComponent({
  props: ['value'],
  setup(props, { slots }) {
    return () =>
      (props.value as object[]).map((data) =>
        h(
          'div',
          { class: 'row' },
          ((slots.default?.() ?? []) as VNode[]).map((col) =>
            (col.children as { body?: (s: object) => VNode[] } | null)?.body?.({ data }),
          ),
        ),
      )
  },
})

describe('InvoicesView', () => {
  it('links the DO, and tags a canvass invoice that has none', async () => {
    const base = { status: 'applied', totalAmount: '1000', createdAt: '2026-12-05T02:00:00Z' }
    list.mockResolvedValue({
      data: [
        { ...base, id: 1, no: 'INV-1', deliveryOrderId: 11, deliveryOrderNo: 'DO-11' },
        { ...base, id: 2, no: 'CV-KS021-261205-002' },
      ],
      meta: { total: 2, limit: 10, offset: 0 },
    })
    const w = mount(InvoicesView, {
      global: {
        stubs: {
          DataTable,
          Toast: true,
          Button: true,
          ResponsiveCard: { template: '<div><slot name="content" /></div>' },
          Tag: { props: ['value'], template: '<span>{{ value }}</span>' },
        },
      },
    })
    await flushPromises()
    const [regular, canvass] = w.findAll('.row')
    expect(regular!.get('a').attributes('data-id')).toBe('11')
    expect(regular!.find('[data-testid="canvass-tag"]').exists()).toBe(false)
    expect(canvass!.find('a').exists()).toBe(false)
    expect(canvass!.get('[data-testid="canvass-tag"]').text()).toBe('invoices.labels.canvass')
  })
})
