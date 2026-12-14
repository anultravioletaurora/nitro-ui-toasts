import type { ColorValue } from 'nitro-ui-renderer'
import type {
  ToastHaptic,
  ToastPosition as NativeToastPosition,
} from './NativeToasts.nitro'

export type ToastPosition = NativeToastPosition
export type HapticType = ToastHaptic
export type ToastDuration = number | 'persistent'

/** An icon and accent colour: one for both appearances, or one per appearance. */
export type ToastTint = ColorValue | { light: ColorValue; dark: ColorValue }

export interface ToastStyle {
  background: ColorValue
  title: ColorValue
  message: ColorValue
  font?: { title?: string; message?: string; icon?: string }
  titleSize?: number
  messageSize?: number
  iconSize?: number
  cornerRadius?: number
  /** The card's outline colour. Has no effect unless `borderWidth` is above 0. */
  borderColor?: ColorValue
  /** The card's outline width in points (dp on Android). Defaults to 0, no border. */
  borderWidth?: number
  /**
   * The card's drop shadow colour. Defaults to black. A light shadow helps the card stand
   * out on a dark background. Android draws it on API 28 and later.
   */
  shadowColor?: ColorValue
  /**
   * How strong the drop shadow is, from 0 to 1. Defaults to 0.16. Android caps how dark an
   * elevation shadow can be, so values above the default raise the card's elevation instead:
   * the shadow spreads further but darkens only slightly.
   */
  shadowOpacity?: number
  /**
   * How far the drop shadow spreads, in points (dp on Android). Defaults to 16. Android has no
   * separate blur, so it scales the card's elevation with the radius.
   */
  shadowRadius?: number
}

export interface ToastPreset {
  icon?: string
  tint?: ToastTint
  haptic?: HapticType
  duration?: ToastDuration
}

export interface ToastOptions {
  preset?: string
  title: string
  message?: string
  icon?: string
  tint?: ToastTint
  haptic?: HapticType
  duration?: ToastDuration
  position?: ToastPosition
  id?: string
  /** Runs when the user taps the toast. Pressable toasts are not dismissed by tapping. */
  onPress?: () => void
}

export interface ConfigureToastsOptions {
  style?: {
    light?: Partial<ToastStyle>
    dark?: Partial<ToastStyle>
  }
  presets?: Record<string, ToastPreset>
  position?: ToastPosition
  duration?: ToastDuration
}
