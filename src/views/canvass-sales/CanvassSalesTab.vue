<template>
  <!-- A tab of CanvassView (/canvass); sales are made on the phone, so there is no Add action. -->
  <div>
    <div class="mb-4 flex flex-wrap items-center gap-3">
      <Select
        v-model="statusFilter"
        :options="statusOptions"
        option-label="label"
        option-value="value"
        show-clear
        :placeholder="t('canvassSales.filters.allStatuses')"
        class="w-48"
        data-testid="status-filter"
      />
      <Select
        v-model="paymentFilter"
        :options="paymentOptions"
        option-label="label"
        option-value="value"
        show-clear
        :placeholder="t('canvassSales.filters.allPayments')"
        class="w-48"
        data-testid="payment-filter"
      />
      <DatePicker
        v-model="dateRange"
        selection-mode="range"
        show-icon
        show-clear
        date-format="yy-mm-dd"
        :placeholder="t('canvassSales.filters.dateRange')"
        class="w-72"
      />
      <InfiniteSelect
        v-model="salesmanFilter"
        :fetch-fn="(q: string) => EmployeesService.listForSelect(q)"
        :custom-filters="canvassFilters"
        option-label="name"
        option-value="id"
        show-clear
        :placeholder="t('canvassSales.filters.allSalesmen')"
        class="min-w-48"
      />
    </div>

    <ResponsiveCard>
      <template #content>
        <TableComponent
          :url="url"
          :columns="columns"
          :query-adapter="CanvassSalesService.toListQuery"
        >
          <template #content="{ col, data }">
            <span v-if="col.field === 'soldAt'">{{ formatDateTime(data.soldAt) }}</span>
            <div v-else-if="col.field === 'customer'" class="flex flex-col text-left">
              <span class="font-medium">{{ data.customer.name }}</span>
              <span class="text-xs text-stone-500">{{ data.customer.code ?? '' }}</span>
            </div>
            <div v-else-if="col.field === 'salesman'" class="flex flex-col text-left">
              <span class="font-medium">{{ data.salesman.name }}</span>
              <span class="text-xs text-stone-500">{{ data.salesman.nip ?? '' }}</span>
            </div>
            <span v-else-if="col.field === 'branch'">{{ data.branch.name }}</span>
            <Tag
              v-else-if="col.field === 'paymentMethod'"
              :severity="paymentMethodSeverity(data.paymentMethod)"
              :value="t(`canvassSales.payment.${data.paymentMethod}`)"
            />
            <span v-else-if="col.field === 'totalAmount'" class="tabular-nums">{{
              moneyText(data.totalAmount)
            }}</span>
            <Tag
              v-else-if="col.field === 'status'"
              :severity="saleStatusSeverity(data.status)"
              :value="t(`canvassSales.status.${data.status}`)"
            />
            <Button
              v-else-if="col.field === ''"
              icon="pi pi-eye"
              size="small"
              text
              :aria-label="t('common.actions.view')"
              @click="router.push({ name: 'CanvassSaleDetail', params: { id: data.id } })"
            />
          </template>
        </TableComponent>
      </template>
    </ResponsiveCard>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import dayjs from 'dayjs'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import TableComponent from '@/components/table/TableComponent.vue'
import ResponsiveCard from '@/components/card/ResponsiveCard.vue'
import InfiniteSelect from '@/components/select/InfiniteSelect.vue'
import { API_ENDPOINTS } from '@/constants/api'
import { useCanvassEmployeeFilter } from '@/composables/useCanvassEmployeeFilter'
import { CanvassSalesService, EmployeesService } from '@/services'
import type { Column } from '@/types'
import type { CanvassPaymentMethod, CanvassSaleStatus } from '@/types/canvassSale.type'
import { paymentMethodSeverity, saleStatusSeverity } from '@/utils/canvassHelpers'
import { formatDateTime, moneyText } from '@/views/visits/visitHelpers'

const { t } = useI18n()
const router = useRouter()
const { filters: canvassFilters } = useCanvassEmployeeFilter()

const statusFilter = ref<CanvassSaleStatus | null>(null)
const paymentFilter = ref<CanvassPaymentMethod | null>(null)
const dateRange = ref<Date[] | null>(null)
const salesmanFilter = ref<number | null>(null)

const statuses: CanvassSaleStatus[] = ['posted', 'voided']
const statusOptions = computed(() =>
  statuses.map((s) => ({ value: s, label: t(`canvassSales.status.${s}`) })),
)
const payments: CanvassPaymentMethod[] = ['cash', 'credit']
const paymentOptions = computed(() =>
  payments.map((p) => ({ value: p, label: t(`canvassSales.payment.${p}`) })),
)

const url = computed(() => {
  const params = new URLSearchParams()
  if (statusFilter.value) params.set('status', statusFilter.value)
  if (paymentFilter.value) params.set('paymentMethod', paymentFilter.value)
  if (salesmanFilter.value) params.set('salesmanId', String(salesmanFilter.value))
  const [from, to] = dateRange.value ?? []
  // A half-picked range is not applied until its end date is chosen.
  if (from && to) {
    params.set('dateFrom', dayjs(from).format('YYYY-MM-DD'))
    params.set('dateTo', dayjs(to).format('YYYY-MM-DD'))
  }
  const qs = params.toString()
  return qs ? `${API_ENDPOINTS.CANVASS_SALES}?${qs}` : API_ENDPOINTS.CANVASS_SALES
})

// The list is newest first server-side, so no column is sortable.
const columns = computed<Column[]>(() => {
  const column = (field: string, header: string, extra: Partial<Column> = {}): Column => ({
    field,
    header,
    sortable: false,
    exportable: true,
    filterable: false,
    ...extra,
  })
  return [
    column('no', t('canvassSales.fields.no')),
    column('soldAt', t('canvassSales.fields.soldAt')),
    column('customer', t('canvassSales.fields.customer')),
    column('salesman', t('canvass.fields.salesman')),
    column('branch', t('canvass.fields.branch'), { hideOnMobile: true }),
    column('paymentMethod', t('canvassSales.fields.payment')),
    column('totalAmount', t('canvassSales.fields.total')),
    column('status', t('common.labels.status')),
    column('', t('common.labels.actions'), { exportable: false }),
  ]
})
</script>
