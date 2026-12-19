import type { NativeToastOptions, NativeToastStyle } from '../../src/NativeToasts.nitro'

export type NativeCall =
  | { method: 'configure'; light: NativeToastStyle; dark: NativeToastStyle }
  | { method: 'show'; options: NativeToastOptions }
  | { method: 'update'; id: string; options: NativeToastOptions }
  | { method: 'dismiss'; id: string }
  | { method: 'setBottomInset'; inset: number }
  | { method: 'registerIconFont'; name: string; data: ArrayBuffer }
  | { method: 'setPressHandler' }

/** Records what the JS layer sends to the native module, in place of the Nitro hybrid object. */
export const native = {
  calls: [] as NativeCall[],
  pressHandler: undefined as ((id: string) => void) | undefined,
  reset() {
    this.calls.length = 0
  },
  /** The calls to one method, without the `method` key. */
  callsTo<M extends NativeCall['method']>(method: M) {
    return this.calls.filter((call): call is Extract<NativeCall, { method: M }> => call.method === method)
  },
  /** Simulates the user tapping the toast with this ID. */
  press(id: string) {
    if (!this.pressHandler) throw new Error('No press handler is registered.')
    this.pressHandler(id)
  },
}

export const NativeToasts = {
  configure: (light: NativeToastStyle, dark: NativeToastStyle) => {
    native.calls.push({ method: 'configure', light, dark })
  },
  show: (options: NativeToastOptions) => {
    native.calls.push({ method: 'show', options })
  },
  update: (id: string, options: NativeToastOptions) => {
    native.calls.push({ method: 'update', id, options })
  },
  dismiss: (id: string) => {
    native.calls.push({ method: 'dismiss', id })
  },
  setBottomInset: (inset: number) => {
    native.calls.push({ method: 'setBottomInset', inset })
  },
  registerIconFont: (name: string, data: ArrayBuffer) => {
    native.calls.push({ method: 'registerIconFont', name, data })
  },
  setPressHandler: (handler: (id: string) => void) => {
    native.calls.push({ method: 'setPressHandler' })
    native.pressHandler = handler
  },
}
