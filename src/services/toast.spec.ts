import { describe, it, expect, afterEach } from 'vitest'
import { commonErrorToast, commonWarnToast, setToastTranslator } from './toast'

describe('toast titles', () => {
  afterEach(() =>
    setToastTranslator((key) =>
      key === 'common.toast.error' ? 'Error' : 'Validation Error',
    ),
  )

  it('use the registered translator', () => {
    setToastTranslator((key) => (key === 'common.toast.error' ? 'Kesalahan' : 'Validasi Gagal'))
    expect(commonErrorToast(new Error('x'), 'g').summary).toBe('Kesalahan')
    expect(commonWarnToast('x', 'g').summary).toBe('Validasi Gagal')
  })

  it('fall back to English before i18n registers', () => {
    expect(commonErrorToast('x', 'g').summary).toBe('Error')
  })
})
