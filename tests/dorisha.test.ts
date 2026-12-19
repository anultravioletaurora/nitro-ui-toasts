import { describe, expect, test } from 'bun:test'
import { dorishaToasts, type DorishaConfig } from '../src/dorisha'
import { getToastConfiguration } from '../src/toasts'
import { native } from './support/native'

type Theme = { background: string; foreground: string; primary: string }
type Palette = 'violet' | 'teal'
type Mode = 'light' | 'dark' | 'oled'
type Font = 'system' | 'serif'
type Settings = { palette: Palette; appearance: Mode | 'system'; font?: Font }

const themes: Record<string, Theme> = {
  'violet-light': { background: '#ffffff', foreground: '#16151d', primary: '#6842d8' },
  'violet-dark': { background: '#1c1a27', foreground: '#f3f2f8', primary: '#a897ff' },
  'violet-oled': { background: '#000000', foreground: '#ffffff', primary: '#a897ff' },
  'teal-light': { background: '#f0fdfa', foreground: '#042f2e', primary: '#0d9488' },
  'teal-dark': { background: '#042f2e', foreground: '#f0fdfa', primary: '#2dd4bf' },
  'teal-oled': { background: '#000000', foreground: '#f0fdfa', primary: '#2dd4bf' },
}

/** A Dorisha config whose settings the test can change, as the user would in the app. */
function fakeDorisha(initial: Settings, modes: readonly Mode[] = ['light', 'dark', 'oled']) {
  let settings = initial
  const listeners = new Set<() => void>()
  const config: DorishaConfig<Theme, Palette, Mode, Font> = {
    modes,
    themes,
    themeName: (palette, mode) => `${palette}-${mode}`,
    settings: {
      get: () => settings,
      subscribe(listener) {
        listeners.add(listener)
        return () => listeners.delete(listener)
      },
    },
  }
  return {
    config,
    listeners,
    change(next: Partial<Settings>) {
      settings = { ...settings, ...next }
      for (const listener of listeners) listener()
    },
  }
}

const style = (theme: Theme) => ({ background: theme.background, title: theme.foreground })

function lastConfigure() {
  const calls = native.callsTo('configure')
  const call = calls[calls.length - 1]
  if (!call) throw new Error('configure was not called')
  return call
}

describe('dorishaToasts', () => {
  test('styles light and dark from the light and dark modes when following the system', () => {
    const { config } = fakeDorisha({ palette: 'violet', appearance: 'system' })
    dorishaToasts(config, { style })
    const { light, dark } = lastConfigure()
    expect(light).toMatchObject({ background: 0xffffffff, title: 0x16151dff })
    expect(dark).toMatchObject({ background: 0x1c1a27ff, title: 0xf3f2f8ff })
  })

  test('uses the chosen mode for both appearances when the user picks one', () => {
    const { config } = fakeDorisha({ palette: 'violet', appearance: 'oled' })
    const modes: Mode[] = []
    dorishaToasts(config, {
      style: (theme, mode) => {
        modes.push(mode)
        return style(theme)
      },
    })
    expect(modes).toEqual(['oled', 'oled'])
    const { light, dark } = lastConfigure()
    expect(light.background).toBe(0x000000ff)
    expect(dark.background).toBe(0x000000ff)
  })

  test('falls back to the first mode when the config has no light or dark mode', () => {
    const { config } = fakeDorisha({ palette: 'teal', appearance: 'system' }, ['oled'])
    dorishaToasts(config, { style })
    expect(lastConfigure().light.background).toBe(0x000000ff)
  })

  test('passes the font setting to the style function', () => {
    const { config } = fakeDorisha({ palette: 'violet', appearance: 'system', font: 'serif' })
    const fonts: (Font | undefined)[] = []
    dorishaToasts(config, {
      style: (theme, _mode, font) => {
        fonts.push(font)
        return { ...style(theme), font: { title: font === 'serif' ? 'Georgia' : undefined } }
      },
    })
    expect(fonts).toEqual(['serif', 'serif'])
    expect(lastConfigure().light.titleFont).toBe('Georgia')
  })

  test('derives presets from the resolved light and dark themes', () => {
    const { config } = fakeDorisha({ palette: 'teal', appearance: 'system' })
    dorishaToasts(config, {
      style,
      presets: (resolved) => ({ info: { tint: { light: resolved.light.primary, dark: resolved.dark.primary } } }),
    })
    expect(getToastConfiguration().presets).toEqual({ info: { tint: { light: '#0d9488', dark: '#2dd4bf' } } })
  })

  test('passes static presets, position and duration through', () => {
    const { config } = fakeDorisha({ palette: 'violet', appearance: 'system' })
    const presets = { success: { icon: 'check-circle' } }
    dorishaToasts(config, { style, presets, position: 'bottom', duration: 1500 })
    expect(getToastConfiguration()).toMatchObject({ presets, position: 'bottom', duration: 1500 })
  })

  test('restyles toasts whenever the settings change', () => {
    const dorisha = fakeDorisha({ palette: 'violet', appearance: 'system' })
    dorishaToasts(dorisha.config, { style })
    dorisha.change({ palette: 'teal' })
    expect(lastConfigure().light.background).toBe(0xf0fdfaff)
    dorisha.change({ appearance: 'dark' })
    expect(lastConfigure().light.background).toBe(0x042f2eff)
    expect(native.callsTo('configure')).toHaveLength(3)
  })

  test('stops following the settings once the returned function is called', () => {
    const dorisha = fakeDorisha({ palette: 'violet', appearance: 'system' })
    const stop = dorishaToasts(dorisha.config, { style })
    stop()
    expect(dorisha.listeners.size).toBe(0)
    dorisha.change({ palette: 'teal' })
    expect(native.callsTo('configure')).toHaveLength(1)
  })

  test('throws when the config has no display modes', () => {
    const { config } = fakeDorisha({ palette: 'violet', appearance: 'system' }, [])
    expect(() => dorishaToasts(config, { style })).toThrow('at least one display mode')
  })

  test('throws when the theme for a palette is missing', () => {
    const { config } = fakeDorisha({ palette: 'violet', appearance: 'system' })
    const broken = { ...config, themeName: () => 'missing' }
    expect(() => dorishaToasts(broken, { style })).toThrow('Dorisha theme "missing" is not available')
  })
})
