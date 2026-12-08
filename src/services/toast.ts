import ToastLife from '@/constants/toastLife'
import type { ToastMessageOptions } from 'primevue'

type ToastTitleKey = 'common.toast.error' | 'common.toast.validationError'

// English until the i18n setup registers its translator; this module stays free of vue-i18n
// so specs that mock it can still import the toast helpers.
const fallbackTitles: Record<ToastTitleKey, string> = {
  'common.toast.error': 'Error',
  'common.toast.validationError': 'Validation Error',
}
let translateTitle: (key: ToastTitleKey) => string = (key) => fallbackTitles[key]

/** Lets the i18n setup translate the toast titles. */
function setToastTranslator(fn: (key: ToastTitleKey) => string): void {
  translateTitle = fn
}

/**
 * Creates a standard error toast notification
 * @param e The error object or message
 * @param group The toast group identifier
 * @param life How long the toast stays on screen, for messages that need more reading time
 * @returns ToastMessageOptions for error display
 */
function commonErrorToast(
  e: unknown,
  group: string,
  life: ToastLife = ToastLife.TWO_SECONDS,
): ToastMessageOptions {
  // Extract error message from Error object or use as-is if it's a string
  const errorMessage = e instanceof Error ? e.message : String(e)

  return {
    severity: 'error',
    summary: translateTitle('common.toast.error'),
    detail: errorMessage,
    life: life,
    group: group,
  }
}

/**
 * Creates a standard success toast notification
 * @param message The success message to display
 * @param group The toast group identifier
 * @returns ToastMessageOptions for success display
 */
function commonSuccessToast(message: string, group: string): ToastMessageOptions {
  return {
    severity: 'success',
    summary: message,
    life: ToastLife.TWO_SECONDS,
    group: group,
  }
}

/**
 * Creates a standard warning toast notification
 * @param message The warning message to display
 * @param group The toast group identifier
 * @returns ToastMessageOptions for warning display
 */
function commonWarnToast(message: string, group: string): ToastMessageOptions {
  return {
    severity: 'warn',
    summary: translateTitle('common.toast.validationError'),
    detail: message,
    life: ToastLife.TWO_SECONDS,
    group: group,
  }
}

export { commonErrorToast, commonSuccessToast, commonWarnToast, setToastTranslator }
