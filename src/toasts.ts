import { NativeToasts, type NativeToastStyle } from './NativeToasts.nitro'
import { toNativeColor } from './color'
import { toMilliseconds } from './duration'
import type { ConfigureToastsOptions, ToastStyle } from './types'

const defaultStyle: ToastStyle = {
  background: '#ffffff',
  title: '#16151d',
  message: '#615d72',
  font: {},
  titleSize: 15,
  messageSize: 13,
  iconSize: 19,
  cornerRadius: 22,
  borderWidth: 0,
  shadowColor: '#000000',
  shadowOpacity: 0.16,
  shadowRadius: 16,
  glass: false,
  snackbar: false,
}

const state: {
  configured: boolean
  light: NativeToastStyle
  dark: NativeToastStyle
  presets: ConfigureToastsOptions['presets']
  position: 'top' | 'bottom'
  duration: number
} = {
  configured: false,
  light: toNativeStyle(defaultStyle),
  dark: toNativeStyle({
    ...defaultStyle,
    background: '#1c1a27',
    title: '#f3f2f8',
    message: '#a9a5b8',
  }),
  presets: {},
  position: 'top',
  duration: 3000,
}

function toNativeStyle(style: ToastStyle): NativeToastStyle {
  const titleSize = style.titleSize ?? 15
  const messageSize = style.messageSize ?? 13
  const iconSize = style.iconSize ?? 19
  const cornerRadius = style.cornerRadius ?? 22
  const borderWidth = style.borderWidth ?? 0
  const shadowOpacity = style.shadowOpacity ?? 0.16
  const shadowRadius = style.shadowRadius ?? 16
  if (
    !Number.isFinite(titleSize) ||
    !Number.isFinite(messageSize) ||
    !Number.isFinite(iconSize) ||
    !Number.isFinite(cornerRadius) ||
    !Number.isFinite(borderWidth) ||
    titleSize <= 0 ||
    messageSize <= 0 ||
    iconSize <= 0 ||
    cornerRadius < 0 ||
    borderWidth < 0
  ) {
    throw new RangeError(
      'Toast font sizes must be positive and corner radius and border width must be nonnegative.',
    )
  }
  if (!Number.isFinite(shadowOpacity) || shadowOpacity < 0 || shadowOpacity > 1) {
    throw new RangeError('Toast shadow opacity must be between 0 and 1.')
  }
  if (!Number.isFinite(shadowRadius) || shadowRadius < 0) {
    throw new RangeError('Toast shadow radius must be finite and nonnegative.')
  }

  return {
    background: toNativeColor(style.background),
    title: toNativeColor(style.title),
    message: toNativeColor(style.message),
    titleFont: style.font?.title ?? '',
    messageFont: style.font?.message ?? '',
    iconFont: style.font?.icon ?? '',
    titleSize,
    messageSize,
    iconSize,
    cornerRadius,
    borderColor: style.borderColor !== undefined ? toNativeColor(style.borderColor) : undefined,
    borderWidth,
    shadowColor: toNativeColor(style.shadowColor ?? '#000000'),
    shadowOpacity,
    shadowRadius,
    glass: style.glass ?? false,
    snackbar: style.snackbar ?? false,
    glassTint: style.glassTint !== undefined ? toNativeColor(style.glassTint) : undefined,
  }
}

/**
 * Sets the toast style, presets and defaults for the whole app. Call it once at startup;
 * calling it again replaces the previous configuration and restyles a visible toast.
 * Toasts shown before any call use the built-in style.
 * @param options The style, presets, position and duration. Omitted settings use the defaults.
 * @throws If a colour is invalid, a size or radius is out of range, or `shadowOpacity` is not
 * between 0 and 1.
 */
export function configureToasts(options: ConfigureToastsOptions = {}): void {
  const light = { ...defaultStyle, ...options.style?.light }
  const dark = {
    ...defaultStyle,
    background: '#1c1a27',
    title: '#f3f2f8',
    message: '#a9a5b8',
    ...options.style?.dark,
  }

  const nativeLight = toNativeStyle(light)
  const nativeDark = toNativeStyle(dark)
  const duration = toMilliseconds(options.duration ?? 3000)
  NativeToasts.configure(nativeLight, nativeDark)

  state.light = nativeLight
  state.dark = nativeDark
  state.presets = options.presets ?? {}
  state.position = options.position ?? 'top'
  state.duration = duration
  state.configured = true
}

/**
 * Lifts bottom toasts above app chrome such as a tab bar or mini player.
 * @param insets.bottom The extra space below bottom toasts, in points (dp on Android),
 * on top of the safe area.
 * @throws If `bottom` is negative or not finite.
 */
export function setToastInsets(insets: { bottom: number }): void {
  if (!Number.isFinite(insets.bottom) || insets.bottom < 0) {
    throw new RangeError('Toast bottom inset must be finite and nonnegative.')
  }
  NativeToasts.setBottomInset(insets.bottom)
}

/**
 * Makes a TrueType or OpenType font available to toast icons under the given name,
 * for use as `style.font.icon`. Icon glyphs can then be passed as the `icon` of a
 * toast or preset.
 * @param name The name to refer to the font by in `style.font.icon`. Must not be empty.
 * @param data The font file's bytes.
 * @throws If the name is empty or the data is not a valid font file.
 */
export function registerToastIconFont(name: string, data: ArrayBuffer): void {
  if (name === '') throw new RangeError('Icon font name must not be empty.')
  NativeToasts.registerIconFont(name, data)
}

export function getToastConfiguration() {
  return state
}
