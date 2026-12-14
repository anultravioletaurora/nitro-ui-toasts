import { processColor, type ColorValue } from 'nitro-ui-renderer'

/** Converts a {@linkcode ColorValue} to the `#rrggbbaa` string the native presenters take. */
export function toNativeColor(value: ColorValue): string {
  let rgba: number
  try {
    rgba = processColor(value)
  } catch {
    throw new TypeError(`Invalid toast color "${value}".`)
  }
  return `#${(rgba >>> 0).toString(16).padStart(8, '0')}`
}
