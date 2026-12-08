import type { CreditLimitAction } from './arClearing.type'

export interface SalesOrderConfig {
  id: number
  branchId: number
  branchName: string
  deliveryDateOffset: number
  expiredDateOffset: number
  approvalFlowId: number | null
  creditLimitAction: CreditLimitAction
  /** Over-limit orders go to this flow instead of approvalFlowId; null means they proceed. */
  creditLimitApprovalFlowId: number | null
  createdAt: string
  updatedAt?: string
}

export interface UpsertSalesOrderConfigDto {
  deliveryDateOffset: number
  expiredDateOffset: number
  approvalFlowId?: number | null
  creditLimitAction?: CreditLimitAction
  creditLimitApprovalFlowId?: number | null
}
