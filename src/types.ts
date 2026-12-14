import type {
  ToastHaptic,
  ToastPosition as NativeToastPosition,
} from './NativeToasts.nitro'

export type ToastPosition = NativeToastPosition
export type HapticType = ToastHaptic
export type ToastDuration = number | 'persistent'

export interface ToastStyle {
  background: string
  title: string
  message: string
  font?: { title?: string; message?: string }
  titleSize?: number
  messageSize?: number
  cornerRadius?: number
}

export interface ToastPreset {
  icon?: string
  tint?: string
  haptic?: HapticType
  duration?: ToastDuration
}

export interface ToastOptions {
  preset?: string
  title: string
  message?: string
  icon?: string
  tint?: string
  haptic?: HapticType
  duration?: ToastDuration
  position?: ToastPosition
  id?: string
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
