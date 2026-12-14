export function normalizeHexColor(value: string): string {
  if (!/^#?(?:[\da-f]{6}|[\da-f]{8})$/i.test(value)) {
    throw new TypeError(`Invalid toast color "${value}"; expected a 6- or 8-digit hex color.`)
  }
  return value.startsWith('#') ? value : `#${value}`
}
