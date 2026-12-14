import type {
  ToastHaptic,
  ToastPosition as NativeToastPosition,
} from './NativeToasts.nitro'

export type ToastPosition = NativeToastPosition
export type HapticType = ToastHaptic
export type ToastDuration = number | 'persistent'

/** An icon and accent colour: one for both appearances, or one per appearance. */
export type ToastTint = string | { light: string; dark: string }

export interface ToastStyle {
  background: string
  title: string
  message: string
  font?: { title?: string; message?: string; icon?: string }
  titleSize?: number
  messageSize?: number
  iconSize?: number
  cornerRadius?: number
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
