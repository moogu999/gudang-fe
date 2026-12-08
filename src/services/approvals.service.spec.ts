import { describe, it, expect, vi, beforeEach } from 'vitest'
import ApiService from './api'
import { ApprovalsService } from './approvals.service'
import type { ApprovalRequestDetail } from '@/types/approval.type'

// "No approval request" is a 204, which axios hands back as an empty string body.
describe('ApprovalsService.getByReference', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('reads an empty 204 body as no request', async () => {
    vi.spyOn(ApiService, 'get').mockResolvedValue('')
    await expect(ApprovalsService.getByReference('sales_order', 9)).resolves.toBeNull()
  })

  it('returns the request when there is one', async () => {
    const request = { id: 3, status: 'pending' } as ApprovalRequestDetail
    vi.spyOn(ApiService, 'get').mockResolvedValue(request)
    await expect(ApprovalsService.getByReference('sales_order', 9)).resolves.toBe(request)
  })
})
