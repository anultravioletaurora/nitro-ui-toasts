import { NativeToasts } from './NativeToasts.nitro'
import type { ToastOptions } from './types'
import { resolveToastOptions } from './toast-options'
import { configureToasts, getToastConfiguration } from './toasts'

let nextId = 0

function ensureConfigured(): void {
  if (!getToastConfiguration().configured) configureToasts()
}

export const toast = {
  show(options: ToastOptions): string {
    ensureConfigured()
    const resolved = resolveToastOptions(options, getToastConfiguration(), `toast-${++nextId}`)
    NativeToasts.show(resolved)
    return resolved.id
  },
  update(id: string, options: ToastOptions): void {
    if (id === '') throw new RangeError('Toast ID must not be empty.')
    ensureConfigured()
    NativeToasts.update(id, resolveToastOptions({ ...options, id }, getToastConfiguration(), id))
  },
  dismiss(id?: string): void {
    if (id === '') throw new RangeError('Toast ID must not be empty.')
    NativeToasts.dismiss(id ?? '')
  },
}
