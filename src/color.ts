import { processColor, type ColorValue } from 'nitro-ui-renderer'

/** Converts a {@linkcode ColorValue} to the 0xRRGGBBAA number the native presenters take. */
export function toNativeColor(value: ColorValue): number {
  try {
    return processColor(value) >>> 0
  } catch {
    throw new TypeError(`Invalid toast color "${value}".`)
  }
}
