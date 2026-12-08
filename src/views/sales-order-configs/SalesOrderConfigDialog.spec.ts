import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import SalesOrderConfigDialog from './SalesOrderConfigDialog.vue'
import DialogMode from '@/constants/dialogMode'
import type { SalesOrderConfig } from '@/types'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: vi.fn() }) }))

const upsert = vi.fn()
vi.mock('@/services', () => ({
  BranchesService: { list: vi.fn() },
  ApprovalsService: { listFlows: vi.fn().mockResolvedValue([]) },
  SalesOrderConfigService: { upsert: (...args: unknown[]) => upsert(...args) },
}))

function config(overrides: Partial<SalesOrderConfig> = {}): SalesOrderConfig {
  return {
    id: 1,
    branchId: 3,
    branchName: 'Jakarta',
    deliveryDateOffset: 1,
    expiredDateOffset: 7,
    approvalFlowId: null,
    creditLimitAction: 'approval',
    creditLimitApprovalFlowId: 4,
    createdAt: '2026-12-08T00:00:00Z',
    ...overrides,
  }
}

function mountDialog(cfg: SalesOrderConfig) {
  return mount(SalesOrderConfigDialog, {
    props: { mode: DialogMode.EDIT, config: cfg },
    global: { plugins: [PrimeVue] },
  })
}

const flowRow = (w: ReturnType<typeof mountDialog>) =>
  w.find('[data-testid="credit-limit-flow-row"]')

async function pick(w: ReturnType<typeof mountDialog>, label: string) {
  const option = w
    .find('[data-testid="credit-limit-action"]')
    .findAll('button')
    .find((b) => b.text() === label)!
  await option.trigger('click')
}

describe('SalesOrderConfigDialog credit limit', () => {
  beforeEach(() => upsert.mockReset().mockResolvedValue(config()))

  it('shows the credit flow picker in Approval mode', () => {
    expect(flowRow(mountDialog(config())).isVisible()).toBe(true)
  })

  it('hides the credit flow picker in Block mode', () => {
    expect(flowRow(mountDialog(config({ creditLimitAction: 'block' }))).isVisible()).toBe(false)
  })

  it('switching to Block hides the picker and saves the action', async () => {
    const w = mountDialog(config())
    await pick(w, 'salesOrderConfigs.labels.creditLimitActionBlock')
    expect(flowRow(w).isVisible()).toBe(false)

    await w.find('form').trigger('submit')
    await flushPromises()
    expect(upsert).toHaveBeenCalledWith(
      3,
      expect.objectContaining({ creditLimitAction: 'block', creditLimitApprovalFlowId: 4 }),
    )
  })
})
