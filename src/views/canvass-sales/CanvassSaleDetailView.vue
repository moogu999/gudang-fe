<template>
  <div class="p-2 sm:p-4 lg:p-10">
    <Toast position="top-center" :group="toastGroup" />

    <div class="mb-4 flex flex-wrap items-center gap-3">
      <Button
        icon="pi pi-arrow-left"
        severity="secondary"
        text
        :aria-label="t('common.actions.back')"
        @click="router.back()"
      />
      <h1 class="text-base font-bold sm:text-lg md:text-2xl">{{ t('canvassSales.viewSale') }}</h1>
      <Button
        v-if="sale && canVoid && sale.voidable"
        class="ml-auto"
        :label="t('canvassSales.void.action')"
        icon="pi pi-ban"
        severity="danger"
        outlined
        data-testid="void-sale"
        @click="openVoid"
      />
    </div>

    <div v-if="isLoading" class="flex justify-center py-10">
      <ProgressSpinner style="width: 2rem; height: 2rem" />
    </div>

    <template v-else-if="sale">
      <Message v-if="sale.status === 'voided'" severity="error" class="mb-4" data-testid="voided">
        <p class="font-medium">
          {{
            t('canvassSales.void.voidedBy', {
              name: sale.voidedByName ?? '—',
              at: formatDateTime(sale.voidedAt),
            })
          }}
        </p>
        <p class="break-words whitespace-pre-wrap" data-testid="void-reason-text">
          {{ sale.voidReason }}
        </p>
      </Message>
      <!-- Says why there is no Void button, to someone who would otherwise have one. -->
      <Message
        v-else-if="canVoid && sale.voidBlockedBy"
        severity="info"
        class="mb-4"
        data-testid="void-blocked"
      >
        {{ t(`canvassSales.voidBlocked.${sale.voidBlockedBy}`) }}
      </Message>

      <ResponsiveCard class="mb-4">
        <template #content>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div v-for="f in fields" :key="f.label" class="flex flex-col gap-1">
              <span class="text-xs font-semibold text-stone-500 uppercase">{{ f.label }}</span>
              <RouterLink
                v-if="f.to"
                :to="f.to"
                class="font-medium text-(--p-primary-color) hover:underline"
                >{{ f.value }}</RouterLink
              >
              <span v-else class="font-medium break-words">{{ f.value }}</span>
              <span v-if="f.hint" class="text-xs break-words text-stone-500">{{ f.hint }}</span>
            </div>
            <div class="flex flex-col gap-1">
              <span class="text-xs font-semibold text-stone-500 uppercase">{{
                t('common.labels.status')
              }}</span>
              <Tag
                class="w-fit"
                :severity="saleStatusSeverity(sale.status)"
                :value="t(`canvassSales.status.${sale.status}`)"
                data-testid="sale-status"
              />
            </div>
            <div class="flex flex-col gap-1">
              <span class="text-xs font-semibold text-stone-500 uppercase">{{
                t('canvassSales.fields.payment')
              }}</span>
              <Tag
                class="w-fit"
                :severity="paymentMethodSeverity(sale.paymentMethod)"
                :value="t(`canvassSales.payment.${sale.paymentMethod}`)"
                data-testid="sale-payment"
              />
            </div>
          </div>
        </template>
      </ResponsiveCard>

      <ResponsiveCard>
        <template #content>
          <!-- Contained, so a narrow screen scrolls the table rather than the page. -->
          <div class="mb-4 overflow-x-auto contain-inline-size">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b border-stone-200 text-left text-stone-500">
                  <th class="py-2 pr-3 font-semibold">{{ t('canvass.fields.product') }}</th>
                  <th class="py-2 pr-3 font-semibold">{{ t('canvass.fields.quantity') }}</th>
                  <th class="py-2 pr-3 text-right font-semibold">
                    {{ t('canvassSales.fields.price') }}
                  </th>
                  <th class="py-2 pr-3 text-right font-semibold">
                    {{ t('canvassSales.fields.discount') }}
                  </th>
                  <th class="py-2 text-right font-semibold">
                    {{ t('canvassSales.fields.amount') }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <!-- A product can be sold and given as a bonus, so its id alone is no key. -->
                <tr
                  v-for="(line, i) in sale.lines"
                  :key="i"
                  class="border-b border-stone-100 align-top"
                  data-testid="sale-line"
                >
                  <td class="py-2 pr-3">
                    <span class="flex items-center gap-2 font-medium">
                      {{ line.productCode }}
                      <Tag
                        v-if="line.isBonus"
                        severity="success"
                        class="text-xs"
                        :value="t('canvassSales.labels.bonus')"
                      />
                    </span>
                    <span class="block text-xs text-stone-500">{{ line.productName }}</span>
                  </td>
                  <td class="py-2 pr-3">
                    <span class="block">{{ formatBaseQty(line.quantity, line.pinnedUom) }}</span>
                    <span class="text-xs text-stone-500">{{ uomLabel(line.pinnedUom) }}</span>
                  </td>
                  <td class="py-2 pr-3 text-right tabular-nums">
                    {{ line.isBonus ? '—' : moneyText(line.price) }}
                  </td>
                  <td class="py-2 pr-3 text-right tabular-nums">
                    <span class="block">{{
                      Number(line.discount) > 0 ? moneyText(line.discount) : '—'
                    }}</span>
                    <span
                      v-for="(d, j) in line.discounts"
                      :key="j"
                      class="block text-xs text-stone-500"
                      >{{ discountText(d) }}</span
                    >
                  </td>
                  <td class="py-2 text-right tabular-nums">
                    {{ line.isBonus ? '—' : moneyText(line.subAmount) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="flex flex-col gap-4 sm:flex-row sm:justify-between">
            <div class="text-sm">
              <template v-if="sale.headerDiscounts.length">
                <p class="mb-1 font-semibold">{{ t('canvassSales.labels.headerDiscounts') }}</p>
                <p
                  v-for="(d, i) in sale.headerDiscounts"
                  :key="i"
                  class="text-stone-600"
                  data-testid="header-discount"
                >
                  {{ discountText(d) }}: {{ moneyText(d.amount) }}
                </p>
              </template>
            </div>
            <dl
              class="grid w-full max-w-sm grid-cols-[1fr_auto] gap-x-6 gap-y-2 rounded-lg border border-stone-200 p-4 text-sm"
              data-testid="sale-totals"
            >
              <template v-for="row in totals" :key="row.label">
                <dt :class="row.strong ? 'font-bold' : 'text-stone-500'">{{ row.label }}</dt>
                <dd class="text-right tabular-nums" :class="{ 'font-bold': row.strong }">
                  {{ row.value }}
                </dd>
              </template>
            </dl>
          </div>
        </template>
      </ResponsiveCard>
    </template>

    <Message v-else severity="error">{{ t('canvass.errors.saleNotFound') }}</Message>

    <Dialog
      v-model:visible="voidVisible"
      modal
      :closable="!isVoiding"
      :header="t('canvassSales.void.title')"
      :breakpoints="{ '640px': '90vw' }"
      class="w-[28rem]"
      data-testid="void-dialog"
    >
      <p v-if="sale" class="mb-3 text-sm">
        {{ t('canvassSales.void.message', { no: sale.no, customer: sale.customer.name }) }}
      </p>
      <label for="void-reason" class="mb-1 block text-sm font-medium">{{
        t('canvassSales.void.reason')
      }}</label>
      <Textarea
        id="void-reason"
        v-model="reason"
        rows="3"
        maxlength="500"
        class="w-full"
        :placeholder="t('canvassSales.void.reasonPlaceholder')"
        :invalid="reasonError"
        data-testid="void-reason"
      />
      <small v-if="reasonError" class="text-red-600">{{
        t('canvass.errors.voidReasonRequired')
      }}</small>
      <template #footer>
        <Button
          :label="t('common.actions.cancel')"
          severity="secondary"
          text
          :disabled="isVoiding"
          @click="voidVisible = false"
        />
        <Button
          :label="t('canvassSales.void.action')"
          severity="danger"
          :loading="isVoiding"
          data-testid="void-confirm"
          @click="submitVoid"
        />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter, type RouteLocationRaw } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useToast } from 'primevue/usetoast'
import dayjs from 'dayjs'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Message from 'primevue/message'
import ProgressSpinner from 'primevue/progressspinner'
import Tag from 'primevue/tag'
import Textarea from 'primevue/textarea'
import Toast from 'primevue/toast'
import ResponsiveCard from '@/components/card/ResponsiveCard.vue'
import { CanvassSalesService } from '@/services'
import { commonSuccessToast } from '@/services/toast'
import DateFormat from '@/constants/dateFormat'
import { PERMISSIONS } from '@/constants/permissions'
import { useAuthStore } from '@/stores'
import type { CanvassSale, CanvassSaleDiscount } from '@/types/canvassSale.type'
import { canvassErrorToast } from '@/utils/canvassErrors'
import {
  formatBaseQty,
  paymentMethodSeverity,
  saleStatusSeverity,
  uomLabel,
} from '@/utils/canvassHelpers'
import { formatDateTime, moneyText, qtyText } from '@/views/visits/visitHelpers'

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const toast = useToast()
const authStore = useAuthStore()

const toastGroup = 'canvassSaleDetail'

const sale = ref<CanvassSale | null>(null)
const isLoading = ref(true)
const saleId = Number(route.params.id)

const canVoid = computed(() => authStore.hasPermission(PERMISSIONS.CANVASS_SALE_VOID))

interface Field {
  label: string
  value: string
  hint?: string
  to?: RouteLocationRaw
}

const fields = computed<Field[]>(() => {
  const s = sale.value
  if (!s) return []
  const list: Field[] = [
    {
      label: t('canvassSales.fields.no'),
      value: s.no,
      // The invoice carries the nota's number.
      to: authStore.hasPermission(PERMISSIONS.INVOICE_READ)
        ? { name: 'InvoiceDetail', params: { id: s.invoiceId } }
        : undefined,
    },
    { label: t('canvassSales.fields.soldAt'), value: `${formatDateTime(s.soldAt)} WIB` },
    {
      label: t('canvassSales.fields.customer'),
      value: s.customer.name,
      hint: [s.customer.code, s.customerAddress, s.customerPhone].filter(Boolean).join(' · '),
    },
    {
      label: t('canvass.fields.salesman'),
      value: s.salesman.name,
      hint: s.salesman.nip ?? undefined,
    },
    { label: t('canvass.fields.vanWarehouse'), value: s.van.name },
    { label: t('canvass.fields.branch'), value: s.branch.name, hint: s.company.name },
    {
      label: t('canvassSales.fields.salesOrder'),
      value: s.salesOrderNo,
      to: authStore.hasPermission(PERMISSIONS.SALES_ORDER_READ)
        ? { name: 'SalesOrderDetail', params: { id: s.salesOrderId } }
        : undefined,
    },
  ]
  if (authStore.hasPermission(PERMISSIONS.VISIT_READ)) {
    list.push({
      label: t('canvassSales.fields.visit'),
      value: t('canvassSales.labels.viewVisit'),
      to: { name: 'Visits', query: { visit: String(s.visitId) } },
    })
  }
  if (s.paymentMethod === 'credit') {
    list.push({
      label: t('canvassSales.fields.dueDate'),
      value: s.dueDate ? dayjs(s.dueDate).format(DateFormat.DATE) : '—',
      hint: s.termDays != null ? t('canvassSales.labels.termDays', { n: s.termDays }) : undefined,
    })
  }
  return list
})

const totals = computed(() => {
  const s = sale.value
  if (!s) return []
  const rows = [
    { label: t('canvassSales.fields.subtotal'), value: moneyText(s.totals.subtotalAmount) },
    { label: t('canvassSales.fields.discount'), value: moneyText(s.totals.discountAmount) },
    { label: t('canvassSales.fields.taxBase'), value: moneyText(s.totals.taxBaseAmount) },
    {
      label:
        Number(s.totals.taxAmount) !== 0
          ? t('canvassSales.fields.taxAtRate', { rate: s.totals.taxRate })
          : t('canvassSales.fields.tax'),
      value: moneyText(s.totals.taxAmount),
    },
    {
      label: t('canvassSales.fields.total'),
      value: moneyText(s.totals.totalAmount),
      strong: true,
    },
  ]
  if (s.paymentMethod === 'cash') {
    rows.push(
      { label: t('canvassSales.fields.cashReceived'), value: moneyText(s.cashReceived ?? '0') },
      { label: t('canvassSales.fields.change'), value: moneyText(s.changeAmount ?? '0') },
    )
  }
  return rows as { label: string; value: string; strong?: boolean }[]
})

/** `PROMO-1 (10%)`: which promotion, and its rate when it is one. */
function discountText(d: CanvassSaleDiscount): string {
  const name = d.promotionCode || t('canvassSales.fields.discount')
  return d.discountType === 'percentage' ? `${name} (${qtyText(d.value)}%)` : name
}

async function load() {
  sale.value = await CanvassSalesService.get(saleId)
}

onMounted(async () => {
  try {
    if (saleId > 0) await load()
  } catch (e) {
    toast.add(canvassErrorToast(e, t, toastGroup))
  } finally {
    isLoading.value = false
  }
})

const voidVisible = ref(false)
const reason = ref('')
const reasonError = ref(false)
const isVoiding = ref(false)

function openVoid() {
  reason.value = ''
  reasonError.value = false
  voidVisible.value = true
}

async function submitVoid() {
  const text = reason.value.trim()
  reasonError.value = !text
  if (!text || isVoiding.value) return
  isVoiding.value = true
  try {
    sale.value = await CanvassSalesService.void(saleId, text)
    voidVisible.value = false
    toast.add(commonSuccessToast(t('canvassSales.void.success'), toastGroup))
  } catch (e) {
    toast.add(canvassErrorToast(e, t, toastGroup))
    // The cash may have been deposited, or the nota collected, meanwhile: show where it stands.
    try {
      await load()
      if (!sale.value?.voidable) voidVisible.value = false
    } catch {
      // The page stays as it was; the toast already reported the failure.
    }
  } finally {
    isVoiding.value = false
  }
}
</script>
