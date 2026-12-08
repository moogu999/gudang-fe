import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import Message from 'primevue/message'
import SalesOrderCreditPanel from './SalesOrderCreditPanel.vue'
import type { CreditExposure } from '@/types/arClearing.type'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))

function exposure(overrides: Partial<CreditExposure> = {}): CreditExposure {
  return {
    customerId: 5,
    creditLimit: '1000.00',
    openAr: '300.00',
    pendingOrders: '100.00',
    undelivered: '0.00',
    unappliedCash: '0.00',
    exposure: '400.00',
    remaining: '600.00',
    action: 'approval',
    creditApprovalFlowConfigured: false,
    ...overrides,
  }
}

function mountPanel(exp: CreditExposure | null, total: number) {
  return mount(SalesOrderCreditPanel, {
    props: { exposure: exp, total },
    global: { plugins: [PrimeVue] },
  })
}

const remainingAfter = (w: ReturnType<typeof mountPanel>) =>
  w.find('[data-testid="so-credit-remaining-after"]').text()
const message = (w: ReturnType<typeof mountPanel>) => w.find('[data-testid="so-credit-message"]')
const severity = (w: ReturnType<typeof mountPanel>) => w.findComponent(Message).props('severity')

describe('SalesOrderCreditPanel', () => {
  it('shows remaining minus the order total', () => {
    const w = mountPanel(exposure(), 250.5)
    expect(remainingAfter(w)).toBe('349.50')
    expect(message(w).exists()).toBe(false)
  })

  it('is hidden when the customer has no limit', () => {
    const w = mountPanel(exposure({ creditLimit: null, remaining: null }), 999999)
    expect(w.find('[data-testid="so-credit-panel"]').exists()).toBe(false)
  })

  it('is hidden while no exposure is loaded', () => {
    const w = mountPanel(null, 10)
    expect(w.find('[data-testid="so-credit-panel"]').exists()).toBe(false)
  })

  it('landing exactly on the limit is not over', () => {
    const w = mountPanel(exposure(), 600)
    expect(remainingAfter(w)).toBe('0.00')
    expect(message(w).exists()).toBe(false)
  })

  it('block mode shows an error', () => {
    const w = mountPanel(exposure({ action: 'block' }), 600.01)
    expect(message(w).text()).toContain('salesOrders.credit.willBlock')
    expect(severity(w)).toBe('error')
  })

  it('approval mode with a credit flow warns that the order is routed', () => {
    const w = mountPanel(exposure({ creditApprovalFlowConfigured: true }), 700)
    expect(message(w).text()).toContain('salesOrders.credit.willRoute')
    expect(severity(w)).toBe('warn')
  })

  it('approval mode without a credit flow only warns', () => {
    const w = mountPanel(exposure(), 700)
    expect(message(w).text()).toContain('salesOrders.credit.overLimit')
    expect(severity(w)).toBe('warn')
  })

  it('a cash-only customer (limit 0) is over with any amount', () => {
    const w = mountPanel(exposure({ creditLimit: '0.00', exposure: '0.00', remaining: '0.00' }), 1)
    expect(message(w).exists()).toBe(true)
  })
})
