import { NativeToasts } from './NativeToasts.nitro'
import type { ToastOptions } from './types'
import { resolveToastOptions } from './toast-options'
import { configureToasts, getToastConfiguration } from './toasts'

let nextId = 0
let pressTarget: { id: string; onPress: () => void } | undefined
let pressHandlerRegistered = false

function ensureConfigured(): void {
  if (!getToastConfiguration().configured) configureToasts()
}

function setPressTarget(id: string, onPress: (() => void) | undefined): void {
  if (onPress === undefined) {
    if (pressTarget?.id === id) pressTarget = undefined
    return
  }
  pressTarget = { id, onPress }
  if (!pressHandlerRegistered) {
    pressHandlerRegistered = true
    NativeToasts.setPressHandler((pressedId) => {
      if (pressTarget?.id === pressedId) pressTarget.onPress()
    })
  }
}

export const toast = {
  show(options: ToastOptions): string {
    ensureConfigured()
    const resolved = resolveToastOptions(options, getToastConfiguration(), `toast-${++nextId}`)
    setPressTarget(resolved.id, options.onPress)
    NativeToasts.show(resolved)
    return resolved.id
  },
  update(id: string, options: ToastOptions): void {
    if (id === '') throw new RangeError('Toast ID must not be empty.')
    ensureConfigured()
    const resolved = resolveToastOptions({ ...options, id }, getToastConfiguration(), id)
    setPressTarget(id, options.onPress)
    NativeToasts.update(id, resolved)
  },
  dismiss(id?: string): void {
    if (id === '') throw new RangeError('Toast ID must not be empty.')
    NativeToasts.dismiss(id ?? '')
  },
}
