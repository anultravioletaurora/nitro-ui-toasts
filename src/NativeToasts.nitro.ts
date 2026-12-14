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
  iconFont: string
  titleSize: number
  messageSize: number
  iconSize: number
  cornerRadius: number
  /** Empty for no border. */
  borderColor: string
  borderWidth: number
  shadowColor: string
  shadowOpacity: number
  shadowRadius: number
}

export interface NativeToastOptions {
  id: string
  title: string
  message: string
  icon: string
  tint: string
  tintDark: string
  haptic: ToastHaptic
  duration: number
  position: ToastPosition
  pressable: boolean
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
  /**
   * Makes a TrueType or OpenType font available to toast icons as {@linkcode name}.
   * @throws If {@linkcode data} is not a valid font file.
   */
  static registerIconFont(name: string, data: ArrayBuffer): void
  /** Receives the ID of the toast the user tapped, for toasts shown with an `onPress`. */
  static setPressHandler(handler: (id: string) => void): void
}
