<template>
  <Toast position="top-center" :group="toastGroup" />
  <div class="flex items-center">
    <h1 class="text-base font-semibold sm:text-lg md:text-2xl">Inventory</h1>
  </div>
  <div class="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
    <div class="flex flex-col items-center gap-1 text-center">
      <h3 class="text-xl font-bold tracking-tight sm:text-2xl">You have no products</h3>
      <p class="text-muted-foreground text-xs sm:text-sm">
        You can start selling as soon as you add a product.
      </p>
      <Button class="mt-4"> Add Product </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { Button } from 'primevue'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'
import ToastLife from '@/constants/toastLife'
import { DENIED_QUERY } from '@/router/routeAccess'
import { commonErrorToast } from '@/services/toast'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const toast = useToast()

const toastGroup = 'home'

// The marker is dropped once announced, so a refresh or Back doesn't repeat the message.
function announceDenied() {
  if (!route.query[DENIED_QUERY]) return
  toast.add(commonErrorToast(t('common.messages.accessDenied'), toastGroup, ToastLife.FIVE_SECONDS))
  router.replace({ name: 'Home' })
}

onMounted(announceDenied)
// Home stays mounted when the refused link was opened from Home itself.
watch(() => route.query[DENIED_QUERY], announceDenied)
</script>
