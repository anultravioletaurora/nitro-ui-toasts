import { describe, expect, test } from 'bun:test'
import { toNativeColor } from '../src/color'

describe('toNativeColor', () => {
  test('converts any colour value to a 0xRRGGBBAA number', () => {
    expect(toNativeColor('#10af8d')).toBe(0x10af8dff)
    expect(toNativeColor('#10af8d80')).toBe(0x10af8d80)
    expect(toNativeColor('rgba(255, 0, 0, 0.5)')).toBe(0xff000080)
    expect(toNativeColor('white')).toBe(0xffffffff)
    expect(toNativeColor(0x10af8dff)).toBe(0x10af8dff)
    expect(toNativeColor(0)).toBe(0)
  })

  test('rejects values that are not colours', () => {
    expect(() => toNativeColor('not-a-color')).toThrow('Invalid toast color')
  })
})
