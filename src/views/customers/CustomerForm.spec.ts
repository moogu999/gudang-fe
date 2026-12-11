import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { ref } from 'vue'
import PrimeVue from 'primevue/config'
import Tabs from 'primevue/tabs'
import InputNumber from 'primevue/inputnumber'
import CustomerForm from './CustomerForm.vue'
import type { Customer, CreateCustomerV1Dto } from '@/types/customer.type'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({ t: (key: string) => key, locale: { value: 'en-US' } }),
}))
// The constants barrel pulls in the real i18n instance; the form only needs FilterOperator.
vi.mock('@/constants', () => ({ FilterOperator: { EQUAL: 'eq' } }))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: vi.fn() }) }))

const creditExposure = vi.fn()
vi.mock('@/services', () => ({
  CurrenciesService: { list: vi.fn() },
  PaymentTermsService: { list: vi.fn() },
  CitiesService: { list: vi.fn() },
  CustomersService: { list: vi.fn() },
  CustomerOutletTypesService: { list: vi.fn() },
  CustomerChannelsService: { list: vi.fn() },
  CustomerCategoriesService: { list: vi.fn() },
  ArOutstandingService: { creditExposure: (...args: unknown[]) => creditExposure(...args) },
}))

let permissions: number[] = []
vi.mock('@/composables', () => ({
  useNumberSeries: () => ({
    codeMode: ref('manual'),
    previewCode: ref(''),
    seriesId: ref(null),
    loading: ref(false),
    hasDefaultSeries: ref(false),
  }),
  usePermissions: () => ({ hasPermission: (id: number) => permissions.includes(id) }),
}))

vi.mock('@/stores/auth', () => ({
  useAuthStore: () => ({ primaryBranchId: 1, branchIds: [1] }),
}))
vi.mock('@/views/sales-teams/salesTeamHelpers', () => ({ userBranchesFetcher: () => vi.fn() }))
vi.mock('@/components/map/LocationPickerDialog.vue', () => ({
  default: { name: 'LocationPickerDialog', template: '<div />' },
}))

const stubs = {
  InfiniteSelect: { template: '<div />' },
  AddressPicker: { template: '<div />' },
  ShipToSection: { template: '<div />' },
  BankingSection: { template: '<div />' },
  OperationalSection: { template: '<div />' },
}

const CREDIT_LIMIT_WRITE = 188

// PrimeVue's TabList observes its ink bar; jsdom has no ResizeObserver.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver

function customer(overrides: Partial<Customer> = {}): Customer {
  return {
    id: 5,
    code: 'C-5',
    branchId: 1,
    name: 'Toko Lima',
    isActive: true,
    joinInvoice: false,
    taxable: false,
    creditLimit: null,
    ...overrides,
  }
}

function mountForm(props: Record<string, unknown> = {}) {
  return mount(CustomerForm, {
    props: { mode: 'edit', customer: customer(), ...props },
    global: { plugins: [PrimeVue], stubs },
  })
}

async function openCreditTab(w: ReturnType<typeof mountForm>) {
  const tab = w.findAll('[role="tab"]').find((t) => t.text() === 'customers.sections.credit')!
  await tab.trigger('click')
  await flushPromises()
}

async function saveDraft(w: ReturnType<typeof mountForm>): Promise<CreateCustomerV1Dto> {
  const btn = w.findAll('button').find((b) => b.text() === 'customers.saveDraft')!
  await btn.trigger('click')
  await flushPromises()
  return w.emitted('saveDraft')![0]![0] as CreateCustomerV1Dto
}

const creditInput = (w: ReturnType<typeof mountForm>) =>
  w
    .findAllComponents(InputNumber)
    .find((c) => c.attributes('data-testid') === 'credit-limit-input')!

describe('CustomerForm credit tab', () => {
  beforeEach(() => {
    permissions = []
    creditExposure.mockReset()
    creditExposure.mockResolvedValue({
      customerId: 5,
      creditLimit: '1000.00',
      openAr: '200.00',
      pendingOrders: '0.00',
      undelivered: '0.00',
      unappliedCash: '50.00',
      exposure: '150.00',
      remaining: '850.00',
      action: 'approval',
      creditApprovalFlowConfigured: false,
    })
  })

  it('renders the Credit tab and loads the exposure when it opens', async () => {
    const w = mountForm()
    expect(creditExposure).not.toHaveBeenCalled()
    await openCreditTab(w)
    expect(creditExposure).toHaveBeenCalledWith(5)
    expect(w.find('[data-testid="credit-remaining"]').text()).toBe('850.00')
  })

  it('disables the limit without CUSTOMER_CREDIT_LIMIT_WRITE', async () => {
    const w = mountForm()
    await openCreditTab(w)
    expect(creditInput(w).props('disabled')).toBe(true)
    expect(w.find('[data-testid="credit-limit-no-permission"]').exists()).toBe(true)
  })

  it('enables the limit with CUSTOMER_CREDIT_LIMIT_WRITE', async () => {
    permissions = [CREDIT_LIMIT_WRITE]
    const w = mountForm()
    await openCreditTab(w)
    expect(creditInput(w).props('disabled')).toBe(false)
    expect(w.find('[data-testid="credit-limit-no-permission"]').exists()).toBe(false)
  })

  it('sends no limit as an explicit null', async () => {
    const dto = await saveDraft(mountForm())
    expect(dto).toHaveProperty('creditLimit', null)
  })

  it('sends no term of payment as an explicit null', async () => {
    const dto = await saveDraft(mountForm())
    expect(dto).toHaveProperty('paymentTermId', null)
  })

  it('echoes a stored term of payment', async () => {
    const dto = await saveDraft(
      mountForm({
        customer: customer({ paymentTermId: 3, paymentTerm: { id: 3, name: 'NET 30' } }),
      }),
    )
    expect(dto.paymentTermId).toBe(3)
  })

  it('echoes a stored limit as a 2-decimal string', async () => {
    const dto = await saveDraft(mountForm({ customer: customer({ creditLimit: '5000000.00' }) }))
    expect(dto.creditLimit).toBe('5000000.00')
  })

  it('sends an entered limit as a 2-decimal string', async () => {
    permissions = [CREDIT_LIMIT_WRITE]
    const w = mountForm()
    await openCreditTab(w)
    creditInput(w).vm.$emit('update:modelValue', 1250.5)
    const dto = await saveDraft(w)
    expect(dto.creditLimit).toBe('1250.50')
  })

  it('a negative limit jumps to the Credit tab', async () => {
    permissions = [CREDIT_LIMIT_WRITE]
    const w = mountForm()
    await openCreditTab(w)
    creditInput(w).vm.$emit('update:modelValue', -1)
    const identity = w
      .findAll('[role="tab"]')
      .find((t) => t.text() === 'customers.sections.identity')!
    await identity.trigger('click')
    const btn = w.findAll('button').find((b) => b.text() === 'customers.saveDraft')!
    await btn.trigger('click')
    await flushPromises()
    expect(w.emitted('saveDraft')).toBeUndefined()
    expect(w.findComponent(Tabs).props('value')).toBe('credit')
  })

  it('hides the summary when the exposure request fails', async () => {
    creditExposure.mockRejectedValue(new Error('forbidden'))
    const w = mountForm()
    await openCreditTab(w)
    expect(w.find('[data-testid="credit-exposure"]').exists()).toBe(false)
  })
})

// The server only upserts operating-hour days, so the blank placeholder days the form
// shows must not be sent: one plain save used to create seven empty rows.
describe('CustomerForm operating hours', () => {
  beforeEach(() => {
    permissions = []
    creditExposure.mockReset()
    creditExposure.mockResolvedValue({})
  })

  it('sends no days for a customer without operating hours', async () => {
    const dto = await saveDraft(mountForm())
    expect(dto.operatingHours).toEqual([])
  })

  it('sends stored days, a closed day and a day with times', async () => {
    const dto = await saveDraft(
      mountForm({
        customer: customer({
          operatingHours: [
            { id: 11, dayOfWeek: 0, isClosed: false },
            { dayOfWeek: 1, isClosed: true },
            { dayOfWeek: 2, isClosed: false, openStart: '08:00' },
            { dayOfWeek: 3, isClosed: false },
          ],
        }),
      }),
    )
    expect(dto.operatingHours!.map((h) => h.dayOfWeek)).toEqual([0, 1, 2])
  })
})
