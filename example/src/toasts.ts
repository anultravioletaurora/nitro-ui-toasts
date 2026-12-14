import { dorishaToasts } from 'nitro-ui-toasts/dorisha'
import dorisha from './dorisha'

dorishaToasts(dorisha, {
  style: (theme) => ({
    background: String(theme.background),
    title: String(theme.foreground),
    message: String(theme['muted-foreground']),
  }),
  presets: {
    success: { icon: 'check-circle', tint: '#22c55e', haptic: 'success' },
    error: { icon: 'alert', tint: '#f0533f', haptic: 'error' },
  },
})
