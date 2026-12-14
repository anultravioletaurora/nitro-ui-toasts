import { configureToasts } from './toasts'
import type { ConfigureToastsOptions, ToastStyle } from './types'

/** The part of Dorisha's settings store that toasts follow. */
export interface DorishaSettingsSource<Palette extends string, Mode extends string, Font extends string> {
  /** Returns the current palette, appearance and font. */
  get(): { palette: Palette; appearance: Mode | 'system'; font?: Font }
  /**
   * Calls the listener whenever the settings change.
   * @returns A function that stops listening.
   */
  subscribe(listener: () => void): () => void
}

export interface DorishaConfig<
  Theme extends Record<string, unknown>,
  Palette extends string,
  Mode extends string,
  Font extends string,
> {
  /** The display modes, such as `'light'`, `'dark'` and `'oled'`. */
  readonly modes: readonly Mode[]
  /** Every resolved theme, by the name `themeName` returns. */
  readonly themes: Record<string, Theme>
  /** The user's settings. */
  readonly settings: DorishaSettingsSource<Palette, Mode, Font>
  /** Returns the name of the theme for a palette in a mode. */
  themeName(palette: Palette, mode: Mode): string
}

/** How `dorishaToasts` builds the toast configuration from Dorisha themes. */
export interface DorishaToastsOptions<Theme, Mode extends string, Font extends string> {
  /**
   * Builds the toast style from a resolved theme. Called for the light and dark appearance
   * each time the user's settings change.
   * @param theme The theme for the user's palette in `mode`.
   * @param mode The display mode, which can be a custom mode such as `'oled'`.
   * @param font The user's font setting, if Dorisha has one.
   */
  style: (
    theme: Theme,
    mode: Mode,
    font: Font | undefined,
  ) => Partial<ToastStyle>
  /** Presets, or a function deriving them from the resolved light and dark themes. */
  presets?:
    | ConfigureToastsOptions['presets']
    | ((themes: { light: Theme; dark: Theme }) => ConfigureToastsOptions['presets'])
  /** The edge toasts enter from. Defaults to `'top'`. */
  position?: ConfigureToastsOptions['position']
  /** How long toasts stay on screen. Defaults to 3000 milliseconds. */
  duration?: ConfigureToastsOptions['duration']
}

/**
 * Configures toasts from a Dorisha config and restyles them whenever the user changes
 * palette, appearance or font.
 * @param dorisha The app's Dorisha config.
 * @param options How to turn a theme into the toast style and presets.
 * @returns A function that stops following the user's settings.
 * @throws If Dorisha has no display modes or a palette's theme is missing.
 */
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
