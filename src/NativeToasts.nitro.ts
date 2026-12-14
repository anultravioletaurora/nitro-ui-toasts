import { Android, iOS, type HybridObject } from 'nitro-core'

export * from '#nitro/NativeToasts'

export type ToastPosition = 'top' | 'bottom'
export type ToastHaptic = 'none' | 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error'

/** A colour as the 0xRRGGBBAA number `processColor` returns. */
type NativeColor = number

export interface NativeToastStyle {
  background: NativeColor
  title: NativeColor
  message: NativeColor
  titleFont: string
  messageFont: string
  iconFont: string
  titleSize: number
  messageSize: number
  iconSize: number
  cornerRadius: number
  /** Undefined for no border. */
  borderColor?: NativeColor
  borderWidth: number
  shadowColor: NativeColor
  shadowOpacity: number
  shadowRadius: number
  glass: boolean
  /** Undefined for untinted glass. */
  glassTint?: NativeColor
  snackbar: boolean
}

export interface NativeToastOptions {
  id: string
  title: string
  message: string
  icon: string
  /** Undefined to tint the icon with the title colour. */
  tint?: NativeColor
  /** Undefined to use `tint` in dark mode too. */
  tintDark?: NativeColor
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
