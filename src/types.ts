import type { ColorValue } from 'nitro-ui-renderer'
import type {
  ToastHaptic,
  ToastPosition as NativeToastPosition,
} from './NativeToasts.nitro'

/** The screen edge a toast enters from: `'top'` or `'bottom'`. */
export type ToastPosition = NativeToastPosition
/**
 * The haptic played when a toast appears: `'none'`, an impact (`'light'`, `'medium'`,
 * `'heavy'`) or a notification (`'success'`, `'warning'`, `'error'`).
 */
export type HapticType = ToastHaptic
/**
 * How long a toast stays on screen, in milliseconds, or `'persistent'` to keep it until it
 * is dismissed or updated.
 */
export type ToastDuration = number | 'persistent'

/** An icon and accent colour: one for both appearances, or one per appearance. */
export type ToastTint = ColorValue | { light: ColorValue; dark: ColorValue }

/** How the toast card looks in one appearance (light or dark). */
export interface ToastStyle {
  /** The card's fill. Hidden behind the glass when `glass` is on and supported. */
  background: ColorValue
  /** The title's text colour, and the icon's colour when no tint is given. */
  title: ColorValue
  /** The message's text colour. */
  message: ColorValue
  /**
   * Native font names for the title, message and icon. Omitted fonts use the system font.
   * Name a font registered with `registerToastIconFont` as `icon` to draw icon glyphs from it.
   */
  font?: { title?: string; message?: string; icon?: string }
  /** The title's point size before accessibility scaling. Defaults to 15. */
  titleSize?: number
  /** The message's point size before accessibility scaling. Defaults to 13. */
  messageSize?: number
  /** The icon's point size before accessibility scaling. Defaults to 19. */
  iconSize?: number
  /** The card's corner radius in points (dp on Android). Defaults to 22. */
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
  /**
   * Draws the card on Liquid Glass instead of `background`, like the system's AirPods and
   * Apple Pencil notices. Requires iOS 26 or later; Android and earlier iOS versions keep the
   * solid `background`. Defaults to false.
   */
  glass?: boolean
  /** Tints the glass. Has no effect unless `glass` is true. Defaults to untinted glass. */
  glassTint?: ColorValue
  /**
   * Draws toasts as Material 3 snackbars on Android: at the bottom of the screen whatever
   * their `position`, with 4dp corners, 14sp text and no icon. Following Material 3, the
   * colours invert the style: `title` fills the snackbar and `background` colours its text.
   * The corner radius, border and shadow options don't apply. iOS ignores it. Defaults to
   * false.
   */
  snackbar?: boolean
}

/** Defaults a toast picks up by naming the preset in `ToastOptions.preset`. */
export interface ToastPreset {
  /**
   * The icon: a glyph from the icon font, or one of the built-in names `'check-circle'`,
   * `'alert'`, `'information'` and `'heart'`. Other text is drawn as is.
   */
  icon?: string
  /** The icon's colour. Defaults to the style's `title` colour. */
  tint?: ToastTint
  /** The haptic played when the toast appears. Defaults to `'none'`. */
  haptic?: HapticType
  /** How long the toast stays on screen. Defaults to `ConfigureToastsOptions.duration`. */
  duration?: ToastDuration
}

/** What a toast shows and how it behaves. Fields left out come from its preset. */
export interface ToastOptions {
  /**
   * A preset registered with `configureToasts`, or `'loading'` for a spinner in place of
   * the icon.
   * @throws When shown, if no preset has this name.
   */
  preset?: string
  /** The toast's first line. */
  title: string
  /** A second, smaller line under the title. Omit it for a single-line toast. */
  message?: string
  /** The icon, overriding the preset's. See `ToastPreset.icon`. */
  icon?: string
  /** The icon's colour, overriding the preset's. */
  tint?: ToastTint
  /** The haptic played when the toast appears, overriding the preset's. */
  haptic?: HapticType
  /** How long the toast stays on screen, overriding the preset's. */
  duration?: ToastDuration
  /** The edge the toast enters from. Defaults to `ConfigureToastsOptions.position`. */
  position?: ToastPosition
  /**
   * An ID to update or dismiss the toast by. Defaults to a generated ID, which `toast.show`
   * returns. Must not be empty.
   */
  id?: string
  /** Runs when the user taps the toast. Pressable toasts are not dismissed by tapping. */
  onPress?: () => void
}

/** Global toast settings, passed to `configureToasts`. */
export interface ConfigureToastsOptions {
  /**
   * The card's look in light and dark appearance. Fields left out keep the built-in light
   * or dark style.
   */
  style?: {
    light?: Partial<ToastStyle>
    dark?: Partial<ToastStyle>
  }
  /** Named presets toasts can pick with `ToastOptions.preset`. */
  presets?: Record<string, ToastPreset>
  /** The edge toasts enter from unless a toast says otherwise. Defaults to `'top'`. */
  position?: ToastPosition
  /** How long toasts stay on screen unless a toast or preset says otherwise. Defaults to 3000. */
  duration?: ToastDuration
}
