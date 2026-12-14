import { Android, iOS, type HybridObject } from 'nitro-core'

export * from '#nitro/NativeToasts'

export type ToastPosition = 'top' | 'bottom'
export type ToastHaptic = 'none' | 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error'

export interface NativeToastStyle {
  background: string
  title: string
  message: string
  titleFont: string
  messageFont: string
  titleSize: number
  messageSize: number
  cornerRadius: number
}

export interface NativeToastOptions {
  id: string
  title: string
  message: string
  icon: string
  tint: string
  haptic: ToastHaptic
  duration: number
  position: ToastPosition
}

@Android({
  language: 'kotlin',
  implementation: { className: 'HybridToasts' },
})
@iOS({
  language: 'swift',
  implementation: { className: 'HybridToasts' },
})
export declare class NativeToasts extends HybridObject {
  static configure(light: NativeToastStyle, dark: NativeToastStyle): void
  static show(options: NativeToastOptions): void
  static update(id: string, options: NativeToastOptions): void
  static dismiss(id: string): void
  static setBottomInset(inset: number): void
}
