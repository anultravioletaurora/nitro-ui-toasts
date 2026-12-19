import { afterEach, describe, expect, it } from 'nitro-ui-harness'
import { toast } from 'nitro-ui-toasts'
import { dorishaToasts } from 'nitro-ui-toasts/dorisha'
import dorisha from '../dorisha'
import { resetToasts, settle } from './reset'

type Settings = ReturnType<typeof dorisha.settings.get>

/** The example's Dorisha config with settings the test can change, as a settings store would. */
function withSettings(initial: Settings) {
  let current = initial
  const listeners = new Set<() => void>()
  return {
    config: {
      ...dorisha,
      settings: {
        get: () => current,
        subscribe(listener: () => void) {
          listeners.add(listener)
          return () => listeners.delete(listener)
        },
      },
    },
    listeners,
    set(next: Partial<Settings>) {
      current = { ...current, ...next }
      for (const listener of listeners) listener()
    },
  }
}

let stop: (() => void) | undefined
afterEach(() => {
  stop?.()
  stop = undefined
  resetToasts()
})

describe('dorishaToasts', () => {
  it('styles toasts from the example themes', async () => {
    const { config } = withSettings(dorisha.settings.get())
    stop = dorishaToasts(config, {
      style: (theme) => ({ background: theme.background, title: theme.foreground, message: theme['muted-foreground'] }),
      presets: (themes) => ({ info: { icon: 'information', tint: { light: themes.light.primary, dark: themes.dark.primary } } }),
    })
    toast.show({ preset: 'info', title: 'Themed' })
    await settle()
  })

  it('restyles a visible toast when the appearance changes', async () => {
    const store = withSettings({ ...dorisha.settings.get(), appearance: 'system' })
    const modes: string[] = []
    stop = dorishaToasts(store.config, {
      style: (theme, mode) => {
        modes.push(mode)
        return { background: theme.background, title: theme.foreground }
      },
    })
    expect(modes).toEqual(['light', 'dark'])
    toast.show({ title: 'Following settings', duration: 'persistent' })
    await settle()
    store.set({ appearance: 'dark' })
    store.set({ appearance: 'light' })
    expect(modes).toEqual(['light', 'dark', 'dark', 'dark', 'light', 'light'])
    await settle()
  })

  it('stops following settings once stopped', () => {
    const store = withSettings(dorisha.settings.get())
    let calls = 0
    const stopFollowing = dorishaToasts(store.config, {
      style: (theme) => {
        calls++
        return { background: theme.background, title: theme.foreground }
      },
    })
    stopFollowing()
    store.set({ appearance: 'dark' })
    expect(calls).toBe(2)
    expect(store.listeners.size).toBe(0)
  })
})
