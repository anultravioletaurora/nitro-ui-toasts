import type { ToastStyle } from 'nitro-ui-toasts'
import { dorishaToasts } from 'nitro-ui-toasts/dorisha'
import dorisha from './dorisha'

export type ShadowDemo = 'default' | 'stronger' | 'softer' | 'glass' | 'native'

const shadows: Record<ShadowDemo, Partial<ToastStyle>> = {
  default: {},
  stronger: { shadowOpacity: 0.5 },
  softer: { shadowOpacity: 0.5, shadowRadius: 32 },
  glass: { glass: true },
  native: { glass: true, snackbar: true },
}

let stop: (() => void) | undefined

export function configureExampleToasts(shadow: ShadowDemo = 'default') {
  stop?.()
  stop = dorishaToasts(dorisha, {
    style: (theme) => ({
      background: theme.background,
      title: theme.foreground,
      message: theme['muted-foreground'],
      ...shadows[shadow],
    }),
    presets: (themes) => ({
      success: { icon: 'check-circle', tint: '#22c55e', haptic: 'success' },
      error: { icon: 'alert', tint: 'rgb(240, 83, 63)', haptic: 'error' },
      info: { icon: 'i', tint: { light: themes.light.primary, dark: themes.dark.primary } },
    }),
  })
}

configureExampleToasts()
