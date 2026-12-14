import { configureToasts } from './toasts'
import type { ConfigureToastsOptions, ToastStyle } from './types'

export interface DorishaSettingsSource<Palette extends string, Mode extends string, Font extends string> {
  get(): { palette: Palette; appearance: Mode | 'system'; font?: Font }
  subscribe(listener: () => void): () => void
}

export interface DorishaConfig<
  Theme extends Record<string, unknown>,
  Palette extends string,
  Mode extends string,
  Font extends string,
> {
  readonly modes: readonly Mode[]
  readonly themes: Record<string, Theme>
  readonly settings: DorishaSettingsSource<Palette, Mode, Font>
  themeName(palette: Palette, mode: Mode): string
}

export interface DorishaToastsOptions<Theme, Mode extends string, Font extends string> {
  style: (
    theme: Theme,
    mode: Mode,
    font: Font | undefined,
  ) => Partial<ToastStyle>
  /** Presets, or a function deriving them from the resolved light and dark themes. */
  presets?:
    | ConfigureToastsOptions['presets']
    | ((themes: { light: Theme; dark: Theme }) => ConfigureToastsOptions['presets'])
  position?: ConfigureToastsOptions['position']
  duration?: ConfigureToastsOptions['duration']
}

export function dorishaToasts<
  Theme extends Record<string, unknown>,
  Palette extends string,
  Mode extends string,
  Font extends string,
>(
  dorisha: DorishaConfig<Theme, Palette, Mode, Font>,
  options: DorishaToastsOptions<Theme, Mode, Font>,
): () => void {
  const configure = () => {
    const settings = dorisha.settings.get()
    const resolveMode = (scheme: 'light' | 'dark'): Mode | undefined => {
      if (settings.appearance !== 'system') return settings.appearance
      return dorisha.modes.find((mode) => mode === scheme) ?? dorisha.modes[0]
    }
    const resolveTheme = (scheme: 'light' | 'dark'): Theme => {
      const mode = resolveMode(scheme)
      if (!mode) throw new Error('Dorisha must define at least one display mode.')
      const themeName = dorisha.themeName(settings.palette, mode)
      const theme = dorisha.themes[themeName]
      if (!theme) throw new Error(`Dorisha theme "${themeName}" is not available.`)
      return theme
    }
    const styleFor = (scheme: 'light' | 'dark') => {
      const mode = resolveMode(scheme)
      if (!mode) throw new Error('Dorisha must define at least one display mode.')
      return options.style(resolveTheme(scheme), mode, settings.font)
    }

    configureToasts({
      style: {
        light: styleFor('light'),
        dark: styleFor('dark'),
      },
      presets: typeof options.presets === 'function'
        ? options.presets({ light: resolveTheme('light'), dark: resolveTheme('dark') })
        : options.presets,
      position: options.position,
      duration: options.duration,
    })
  }

  configure()
  return dorisha.settings.subscribe(configure)
}
