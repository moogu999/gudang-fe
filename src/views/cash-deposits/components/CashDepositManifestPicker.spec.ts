import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { h, defineComponent, type VNode } from 'vue'
import CashDepositManifestPicker from './CashDepositManifestPicker.vue'
import type { ManifestCandidate, ManifestCandidateResponse } from '@/types/cashDeposit.type'
import type { PickedInvoiceLine } from '../cashDepositLines'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({ t: (key: string) => key, locale: { value: 'en-US' } }),
}))

function candidate(id: number, remaining: string, deposited = '0'): ManifestCandidate {
  return {
    invoiceId: id,
    invoiceNo: `INV-${id}`,
    deliveryOrderNo: `DO-${id}`,
    customerId: 1,
    customerName: 'Toko Makmur',
    invoiceDate: '2026-09-18',
    ageDays: 2,
    totalAmount: String(Number(remaining) + Number(deposited)),
    alreadyDepositedAmount: deposited,
    remainingAmount: remaining,
  }
}

const manifestCandidates = vi.fn()

vi.mock('@/services', () => ({
  CashDepositsService: { manifestCandidates: (...args: unknown[]) => manifestCandidates(...args) },
}))

function respond(
  mode: ManifestCandidateResponse['mode'],
  data: ManifestCandidate[],
  total = data.length,
): ManifestCandidateResponse {
  return { mode, data, meta: { total, limit: 10, offset: 0 } }
}

interface RowLike {
  invoiceId: number
  visitCollectionId?: number | null
}

const rowKey = (r: RowLike) => r.visitCollectionId ?? r.invoiceId

// See ApPaymentOpenItemPicker.spec.ts: PrimeVue's DataTable calls each Column's #body slot
// itself, so a template-only stub can't forward per-row data — this one reads the slots off
// the Column vnodes directly.
const DataTableStub = defineComponent({
  name: 'DataTable',
  props: ['value', 'selection'],
  emits: ['row-select', 'row-unselect', 'select-all-change', 'page'],
  setup(props, { slots, emit }) {
    return () => {
      const columnVNodes = (slots.default?.() ?? []) as VNode[]
      const rows = (props.value as RowLike[]).map((item) => {
        const selected = (props.selection as RowLike[]).some((s) => rowKey(s) === rowKey(item))
        const bodies = columnVNodes.map((col) => {
          const bodySlot = (col.children as Record<string, unknown> | null)?.body as
            | ((scope: { data: RowLike }) => VNode[])
            | undefined
          return bodySlot ? bodySlot({ data: item }) : null
        })
        return h('div', { class: 'row', key: rowKey(item) }, [
          h('input', {
            type: 'checkbox',
            class: 'row-checkbox',
            checked: selected,
            onChange: () => emit(selected ? 'row-unselect' : 'row-select', { data: item }),
          }),
          ...bodies,
        ])
      })
      return h('div', {}, rows)
    }
  },
})

const stubs = {
  global: {
    stubs: {
      Message: { name: 'Message', template: '<div class="message"><slot /></div>' },
      Tag: { name: 'Tag', props: ['value'], template: '<span class="tag">{{ value }}</span>' },
      InputText: { name: 'InputText', template: '<input />' },
      InputNumber: {
        name: 'InputNumber',
        props: ['modelValue', 'disabled', 'max'],
        emits: ['update:modelValue'],
        template:
          '<input class="amount" :value="modelValue" :disabled="disabled" @input="$emit(\'update:modelValue\', Number($event.target.value))" />',
      },
      DataTable: DataTableStub,
    },
  },
}

function mountPicker(props: Record<string, unknown> = {}) {
  return mount(CashDepositManifestPicker, {
    props: { employeeId: 7, depositDate: '2026-09-20', ...props },
    ...stubs,
  })
}

function lastLines(wrapper: ReturnType<typeof mountPicker>): PickedInvoiceLine[] {
  const emitted = wrapper.emitted('update:lines')!
  return emitted[emitted.length - 1][0] as PickedInvoiceLine[]
}

describe('CashDepositManifestPicker', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('driver mode pre-ticks every row, defaulting each amount to its remaining amount', async () => {
    manifestCandidates.mockResolvedValue(
      respond('driver', [candidate(1, '1000000'), candidate(2, '250000')]),
    )
    const wrapper = mountPicker()
    await flushPromises()

    const lines = lastLines(wrapper)
    expect(lines.map((l) => [l.invoiceId, l.amount])).toEqual([
      [1, 1000000],
      [2, 250000],
    ])
  })

  it('driver mode does not pre-tick when editing a saved draft', async () => {
    manifestCandidates.mockResolvedValue(respond('driver', [candidate(1, '1000')]))
    const wrapper = mountPicker({ preselect: false })
    await flushPromises()

    expect(lastLines(wrapper)).toHaveLength(0)
  })

  it('collector mode starts with every row unticked', async () => {
    manifestCandidates.mockResolvedValue(
      respond('collector', [candidate(1, '1000'), candidate(2, '2000')]),
    )
    const wrapper = mountPicker()
    await flushPromises()

    expect(lastLines(wrapper)).toHaveLength(0)
    expect(wrapper.emitted('update:mode')!.at(-1)).toEqual(['collector'])
  })

  it('renders nothing for an ad-hoc-only employee', async () => {
    manifestCandidates.mockResolvedValue(respond('adhoc', []))
    const wrapper = mountPicker()
    await flushPromises()

    expect(wrapper.findComponent({ name: 'DataTable' }).exists()).toBe(false)
    expect(wrapper.emitted('update:mode')!.at(-1)).toEqual(['adhoc'])
  })

  it('clamps an edited amount to the remaining amount', async () => {
    manifestCandidates.mockResolvedValue(respond('collector', [candidate(1, '1000')]))
    const wrapper = mountPicker()
    await flushPromises()

    await wrapper.find('.row-checkbox').trigger('change')
    await flushPromises()
    await wrapper.find('.amount').setValue(9999)
    await flushPromises()

    expect(lastLines(wrapper)[0].amount).toBe(1000)
  })

  it('flips the row pill from partial to paid at the remaining amount', async () => {
    manifestCandidates.mockResolvedValue(respond('collector', [candidate(1, '1000')]))
    const wrapper = mountPicker()
    await flushPromises()

    await wrapper.find('.row-checkbox').trigger('change')
    await flushPromises()
    expect(wrapper.text()).toContain('cashDeposits.picker.lineStatus.paid')

    await wrapper.find('.amount').setValue(400)
    await flushPromises()
    expect(wrapper.text()).toContain('cashDeposits.picker.lineStatus.partial')
    expect(wrapper.text()).not.toContain('cashDeposits.picker.lineStatus.paid')
  })

  it('keeps ticked rows across a page change', async () => {
    manifestCandidates.mockResolvedValueOnce(respond('collector', [candidate(1, '1000')], 2))
    const wrapper = mountPicker()
    await flushPromises()

    await wrapper.find('.row-checkbox').trigger('change')
    await flushPromises()

    manifestCandidates.mockResolvedValueOnce(respond('collector', [candidate(2, '2000')], 2))
    wrapper.findComponent({ name: 'DataTable' }).vm.$emit('page', { page: 1, rows: 10 })
    await flushPromises()

    expect(lastLines(wrapper).map((l) => l.invoiceId)).toEqual([1])
  })

  it('seeds ticked rows from the saved lines of a draft', async () => {
    manifestCandidates.mockResolvedValue(respond('collector', [candidate(1, '1000')]))
    const wrapper = mountPicker({
      preselect: false,
      initialLines: [
        {
          id: 9,
          lineType: 'invoice',
          invoiceId: 1,
          invoiceNo: 'INV-1',
          customerId: null,
          customerName: 'Toko Makmur',
          categoryId: null,
          categoryName: null,
          note: null,
          referenceAmount: '1000',
          amount: '600',
        },
      ],
    })
    await flushPromises()

    expect(lastLines(wrapper).map((l) => [l.invoiceId, l.amount])).toEqual([[1, 600]])
  })

  describe('visit_collection mode', () => {
    function visitRow(collectionId: number, invoiceId: number, amount: string): ManifestCandidate {
      return {
        ...candidate(invoiceId, amount),
        totalAmount: '5000000',
        visitCollectionId: collectionId,
        visitDate: '2026-12-09',
        collectedAmount: amount,
      }
    }

    it('ticks nothing up front and shows the collected amount read-only', async () => {
      manifestCandidates.mockResolvedValue(
        respond('visit_collection', [visitRow(31, 1, '1500000.5')]),
      )
      const wrapper = mountPicker()
      await flushPromises()

      expect(wrapper.emitted('update:mode')!.at(-1)).toEqual(['visit_collection'])
      expect(lastLines(wrapper)).toEqual([])
      expect(wrapper.find('.amount').exists()).toBe(false)
      expect(wrapper.get('[data-testid="visit-collection-amount"]').text()).toBe('1,500,000.50')
    })

    it('keeps two visits of one invoice apart and carries the collection id', async () => {
      manifestCandidates.mockResolvedValue(
        respond('visit_collection', [visitRow(31, 1, '1000000'), visitRow(32, 1, '250000')]),
      )
      const wrapper = mountPicker()
      await flushPromises()

      const boxes = wrapper.findAll('.row-checkbox')
      await boxes[0]!.trigger('change')
      await boxes[1]!.trigger('change')

      const lines = lastLines(wrapper)
      expect(lines).toHaveLength(2)
      expect(lines.map((l) => [l.visitCollectionId, l.invoiceId, l.amount])).toEqual([
        [31, 1, 1000000],
        [32, 1, 250000],
      ])
      expect(lines[0]!.visitDate).toBe('2026-12-09')
    })

    it('seeds a saved draft by collection id with its amount as the cap', async () => {
      manifestCandidates.mockResolvedValue(respond('visit_collection', []))
      const wrapper = mountPicker({
        preselect: false,
        initialLines: [
          {
            id: 1,
            lineType: 'invoice',
            invoiceId: 1,
            invoiceNo: 'INV-1',
            visitCollectionId: 31,
            visitDate: '2026-12-09',
            customerId: 1,
            customerName: 'Toko Makmur',
            categoryId: null,
            categoryName: null,
            note: null,
            referenceAmount: '5000000',
            amount: '1000000',
          },
        ],
      })
      await flushPromises()

      const [line] = lastLines(wrapper)
      expect(line).toMatchObject({
        visitCollectionId: 31,
        amount: 1000000,
        remainingAmount: 1000000,
      })
    })
  })

  it('tags a canvass nota, which has no delivery order', async () => {
    const nota = { ...candidate(2, '250000'), deliveryOrderNo: undefined, visitCollectionId: 12 }
    manifestCandidates.mockResolvedValue(
      respond('visit_collection', [{ ...candidate(1, '1000'), visitCollectionId: 11 }, nota]),
    )
    const wrapper = mountPicker()
    await flushPromises()
    const rows = wrapper.findAll('.row')
    expect(rows[0].text()).toContain('DO-1')
    expect(rows[0].find('[data-testid="canvass-tag"]').exists()).toBe(false)
    expect(rows[1].find('[data-testid="canvass-tag"]').exists()).toBe(true)
  })
})
