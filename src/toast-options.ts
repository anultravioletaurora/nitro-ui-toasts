import type { NativeToastOptions } from './NativeToasts.nitro'
import { toNativeColor } from './color'
import { toMilliseconds } from './duration'
import type { ConfigureToastsOptions, ToastOptions, ToastPreset } from './types'

export interface ToastOptionDefaults {
  presets?: ConfigureToastsOptions['presets']
  position: NonNullable<ToastOptions['position']>
  duration: number
}

export function resolveToastOptions(
  options: ToastOptions,
  configuration: ToastOptionDefaults,
  fallbackId: string,
): NativeToastOptions {
  if (options.id === '') throw new RangeError('Toast ID must not be empty.')

  const preset: ToastPreset | undefined = options.preset === 'loading'
    ? { icon: 'loading' }
    : options.preset
      ? configuration.presets?.[options.preset]
      : undefined

  if (options.preset && options.preset !== 'loading' && !preset) {
    throw new Error(`Unknown toast preset "${options.preset}".`)
  }

  const tint = options.tint ?? preset?.tint
  const lightTint = typeof tint === 'object' ? tint.light : tint
  const darkTint = typeof tint === 'object' ? tint.dark : undefined
  return {
    id: options.id ?? fallbackId,
    title: options.title,
    message: options.message ?? '',
    icon: options.icon ?? preset?.icon ?? '',
    tint: lightTint !== undefined ? toNativeColor(lightTint) : undefined,
    tintDark: darkTint !== undefined ? toNativeColor(darkTint) : undefined,
    haptic: options.haptic ?? preset?.haptic ?? 'none',
    duration: toMilliseconds(options.duration ?? preset?.duration ?? configuration.duration),
    position: options.position ?? configuration.position,
    pressable: options.onPress !== undefined,
  }
}
