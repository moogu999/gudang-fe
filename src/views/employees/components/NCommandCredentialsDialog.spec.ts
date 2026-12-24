import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import NCommandCredentialsDialog from './NCommandCredentialsDialog.vue'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
}))

const add = vi.fn()
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add }) }))

const copy = vi.fn()
vi.mock('@vueuse/core', () => ({
  useClipboard: () => ({ copy, isSupported: { value: true } }),
}))

const grant = { email: 'siti@example.com', password: 'Abc123!xyzQW' }

function mountDialog() {
  return mount(NCommandCredentialsDialog, {
    props: { grant, toastGroup: 'g' },
    global: {
      plugins: [PrimeVue],
      stubs: {
        Dialog: {
          props: ['closable'],
          template:
            '<div><span v-if="closable !== false" class="p-dialog-close-button" /><slot /><slot name="footer" /></div>',
        },
      },
    },
  })
}

describe('NCommandCredentialsDialog', () => {
  beforeEach(() => {
    add.mockReset()
    copy.mockReset()
  })

  it('shows the login email, the password and where it was sent', () => {
    const w = mountDialog()
    expect(w.find('[data-testid="ncommand-email"]').text()).toBe(grant.email)
    expect(w.find('[data-testid="ncommand-password"]').text()).toBe(grant.password)
    expect(w.text()).toContain(`employees.access.sentToEmail {"email":"${grant.email}"}`)
    expect(w.text()).toContain('employees.access.shownOnce')
  })

  it('copies the password and confirms with a toast', async () => {
    const w = mountDialog()
    await w.find('[data-testid="ncommand-copy"]').trigger('click')
    await flushPromises()
    expect(copy).toHaveBeenCalledWith(grant.password)
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({ group: 'g', summary: 'employees.access.copied' }),
    )
  })

  it('closes only from the button', async () => {
    const w = mountDialog()
    expect(w.find('.p-dialog-close-button').exists()).toBe(false)
    await w.find('[data-testid="ncommand-close"]').trigger('click')
    expect(w.emitted('close')).toHaveLength(1)
  })
})
