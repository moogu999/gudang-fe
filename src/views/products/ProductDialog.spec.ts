import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createI18n } from 'vue-i18n'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import enUS from '@/i18n/locales/en-US'
import ApiService from '@/services/api'

const { create, preview } = vi.hoisted(() => ({ create: vi.fn(), preview: vi.fn() }))

vi.mock('@/services', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services')>()
  vi.spyOn(actual.ProductsService, 'create').mockImplementation(create)
  vi.spyOn(actual.NumberSeriesService, 'preview').mockImplementation(preview)
  return actual
})

import ProductDialog from './ProductDialog.vue'

async function mountDialog() {
  const wrapper = mount(ProductDialog, {
    global: {
      plugins: [
        createPinia(),
        PrimeVue,
        ToastService,
        createI18n({ legacy: false, locale: 'en-US', messages: { 'en-US': enUS } }),
      ],
      stubs: { Toast: true, InfiniteScrollSelect: true },
    },
  })
  await flushPromises()
  return wrapper
}

async function save(wrapper: Awaited<ReturnType<typeof mountDialog>>) {
  await wrapper.find('#name').setValue('Kopi')
  await wrapper.find('form').trigger('submit')
  await flushPromises()
}

describe('ProductDialog code', () => {
  beforeEach(() => {
    vi.spyOn(ApiService, 'get').mockResolvedValue({ data: [], meta: { total: 0 } })
    create.mockReset().mockResolvedValue({ id: 1 })
    preview.mockReset().mockResolvedValue({ code: 'ITM-001', seriesId: 3 })
  })

  it('leaves the code to the server in auto mode', async () => {
    await save(await mountDialog())

    expect(create).toHaveBeenCalledTimes(1)
    expect(create.mock.calls[0]![0].code).toBeUndefined()
    expect(create.mock.calls[0]![0].name).toBe('Kopi')
  })

  it('sends the typed code when there is no series', async () => {
    preview.mockRejectedValue(new Error('no series'))
    const wrapper = await mountDialog()
    await wrapper.find('#code').setValue('MAN-1')
    await save(wrapper)

    expect(create.mock.calls[0]![0].code).toBe('MAN-1')
  })
})
