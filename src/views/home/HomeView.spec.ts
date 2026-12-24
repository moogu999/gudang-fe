import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { reactive } from 'vue'
import PrimeVue from 'primevue/config'
import HomeView from './HomeView.vue'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))
const add = vi.fn()
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add }) }))
vi.mock('primevue/toast', () => ({ default: { template: '<div />' } }))
const route = reactive<{ query: Record<string, string> }>({ query: {} })
const replace = vi.fn(() => {
  route.query = {}
})
vi.mock('vue-router', () => ({ useRoute: () => route, useRouter: () => ({ replace }) }))

const mountHome = () => mount(HomeView, { global: { plugins: [PrimeVue] } })

describe('HomeView access message', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    route.query = {}
  })

  it('says nothing on a normal visit', async () => {
    mountHome()
    await flushPromises()
    expect(add).not.toHaveBeenCalled()
  })

  it('says why the user was sent here, once', async () => {
    route.query = { denied: '/users' }
    mountHome()
    await flushPromises()
    expect(add).toHaveBeenCalledOnce()
    expect(add.mock.calls[0]![0]).toMatchObject({ detail: 'common.messages.accessDenied' })
    expect(replace).toHaveBeenCalledWith({ name: 'Home' })
  })

  it('also when a refused link is opened from Home itself', async () => {
    mountHome()
    route.query = { denied: '/users' }
    await flushPromises()
    expect(add).toHaveBeenCalledOnce()
  })
})
