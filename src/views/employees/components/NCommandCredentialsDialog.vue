<template>
  <Dialog
    :visible="true"
    :header="t('employees.access.credentialsTitle')"
    modal
    :closable="false"
    :dismissable-mask="false"
    :close-on-escape="false"
    :breakpoints="{ '960px': '75vw', '640px': '90vw' }"
    :style="{ width: '32rem' }"
  >
    <div class="flex flex-col gap-4">
      <div class="flex flex-col gap-1">
        <span class="text-xs tracking-wide text-stone-500 uppercase">
          {{ t('employees.access.loginEmail') }}
        </span>
        <span class="text-sm font-semibold break-all" data-testid="ncommand-email">
          {{ grant.email }}
        </span>
      </div>

      <div class="flex flex-col gap-1">
        <span class="text-xs tracking-wide text-stone-500 uppercase">
          {{ t('employees.access.password') }}
        </span>
        <div class="flex items-center gap-2">
          <div
            class="flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 font-mono text-lg tracking-wider break-all"
            data-testid="ncommand-password"
          >
            {{ grant.password }}
          </div>
          <Button
            icon="pi pi-copy"
            :label="t('employees.access.copy')"
            severity="secondary"
            outlined
            size="small"
            :disabled="!isSupported"
            data-testid="ncommand-copy"
            @click="onCopy"
          />
        </div>
      </div>

      <Message severity="info" :closable="false">
        {{ t('employees.access.sentToEmail', { email: grant.email }) }}
      </Message>
      <Message severity="warn" :closable="false">
        {{ t('employees.access.shownOnce') }}
      </Message>
    </div>

    <template #footer>
      <Button
        :label="t('common.actions.close')"
        data-testid="ncommand-close"
        @click="emit('close')"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useClipboard } from '@vueuse/core'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Message from 'primevue/message'
import { useToast } from 'primevue/usetoast'
import { commonSuccessToast } from '@/services/toast'
import type { NCommandGrant } from '@/types/employee.type'

const props = defineProps<{
  grant: NCommandGrant
  toastGroup: string
}>()

const emit = defineEmits<{ close: [] }>()

const { t } = useI18n()
const toast = useToast()
const { copy, isSupported } = useClipboard({ legacy: true })

async function onCopy() {
  await copy(props.grant.password)
  toast.add(commonSuccessToast(t('employees.access.copied'), props.toastGroup))
}
</script>
