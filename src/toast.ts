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

/** Shows, updates and dismisses toasts. One toast is on screen at a time. */
export const toast = {
  /**
   * Shows a toast, replacing the one on screen.
   * @param options What the toast shows and how it behaves.
   * @returns The toast's ID, for `update` and `dismiss`.
   * @throws If the preset is unknown, a colour is invalid, or the duration is negative.
   */
  show(options: ToastOptions): string {
    ensureConfigured()
    const resolved = resolveToastOptions(options, getToastConfiguration(), `toast-${++nextId}`)
    setPressTarget(resolved.id, options.onPress)
    NativeToasts.show(resolved)
    return resolved.id
  },
  /**
   * Changes the toast with this ID in place and restarts its timer, such as turning a
   * `'loading'` toast into a `'success'` one. Does nothing if that toast is no longer shown.
   * @param id The ID `show` returned or the toast was given.
   * @param options The toast's new content; it replaces the old options rather than merging.
   * @throws If the ID is empty, the preset is unknown, or a colour is invalid.
   */
  update(id: string, options: ToastOptions): void {
    if (id === '') throw new RangeError('Toast ID must not be empty.')
    ensureConfigured()
    const resolved = resolveToastOptions({ ...options, id }, getToastConfiguration(), id)
    setPressTarget(id, options.onPress)
    NativeToasts.update(id, resolved)
  },
  /**
   * Hides a toast.
   * @param id The toast to hide. Omit it to hide whichever toast is showing.
   * @throws If the ID is empty.
   */
  dismiss(id?: string): void {
    if (id === '') throw new RangeError('Toast ID must not be empty.')
    NativeToasts.dismiss(id ?? '')
  },
}
