<template>
  <div
    v-if="limit !== null"
    class="space-y-2 rounded-lg border border-stone-200 p-3 text-sm"
    data-testid="so-credit-panel"
  >
    <div class="font-semibold">{{ t('salesOrders.credit.title') }}</div>
    <dl class="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1">
      <dt class="text-stone-600">{{ t('salesOrders.credit.limit') }}</dt>
      <dd class="text-right tabular-nums">{{ formatAmount(limit) }}</dd>
      <dt class="text-stone-600">{{ t('salesOrders.credit.exposure') }}</dt>
      <dd class="text-right tabular-nums">{{ formatAmount(parseFloat(exposure!.exposure)) }}</dd>
      <dt class="font-semibold">{{ t('salesOrders.credit.remainingAfter') }}</dt>
      <dd
        class="text-right font-semibold tabular-nums"
        :class="{ 'text-red-600': isOver }"
        data-testid="so-credit-remaining-after"
      >
        {{ formatAmount(remainingAfter) }}
      </dd>
    </dl>
    <Message
      v-if="isOver"
      :severity="exposure!.action === 'block' ? 'error' : 'warn'"
      size="small"
      data-testid="so-credit-message"
    >
      {{ t(overLimitMessageKey) }}
    </Message>
  </div>
</template>

<script setup lang="ts">
import { computed, type PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import Message from 'primevue/message'
import type { CreditExposure } from '@/types/arClearing.type'

const { t } = useI18n()

const props = defineProps({
  /** The customer's exposure; null while loading or when the request failed. */
  exposure: {
    type: Object as PropType<CreditExposure | null>,
    default: null,
  },
  /** The order's current total. */
  total: {
    type: Number,
    default: 0,
  },
})

/** null hides the panel: no exposure loaded, or the customer has no limit. */
const limit = computed(() =>
  props.exposure?.creditLimit != null ? parseFloat(props.exposure.creditLimit) : null,
)

const remainingAfter = computed(() => {
  const remaining = props.exposure?.remaining != null ? parseFloat(props.exposure.remaining) : 0
  return round2(remaining - props.total)
})

// The server's rule: over when exposure + this order > limit, so landing exactly on 0 is fine.
const isOver = computed(() => limit.value !== null && remainingAfter.value < 0)

// Advisory only: the server makes the real decision on save.
const overLimitMessageKey = computed(() => {
  if (props.exposure?.action === 'block') return 'salesOrders.credit.willBlock'
  if (props.exposure?.creditApprovalFlowConfigured) return 'salesOrders.credit.willRoute'
  return 'salesOrders.credit.overLimit'
})

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

function formatAmount(value: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}
</script>
