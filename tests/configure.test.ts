import { describe, expect, test } from 'bun:test'
import { configureToasts, getToastConfiguration, registerToastIconFont, setToastInsets } from '../src/toasts'
import { native } from './support/native'

function lastConfigure() {
  const calls = native.callsTo('configure')
  const call = calls[calls.length - 1]
  if (!call) throw new Error('configure was not called')
  return call
}

describe('configureToasts', () => {
  test('sends the built-in light and dark styles when called without options', () => {
    configureToasts()
    const { light, dark } = lastConfigure()
    expect(light).toEqual({
      background: 0xffffffff,
      title: 0x16151dff,
      message: 0x615d72ff,
      titleFont: '',
      messageFont: '',
      iconFont: '',
      titleSize: 15,
      messageSize: 13,
      iconSize: 19,
      cornerRadius: 22,
      borderColor: undefined,
      borderWidth: 0,
      shadowColor: 0x000000ff,
      shadowOpacity: 0.16,
      shadowRadius: 16,
      glass: false,
      glassTint: undefined,
      snackbar: false,
    })
    expect(dark).toMatchObject({ background: 0x1c1a27ff, title: 0xf3f2f8ff, message: 0xa9a5b8ff })
  })

  test('merges each appearance over its own built-in style', () => {
    configureToasts({
      style: {
        light: { background: '#10af8d', font: { title: 'Avenir-Heavy', icon: 'Icons' } },
        dark: { cornerRadius: 8, borderColor: 'white', borderWidth: 1, glass: true, glassTint: '#00000080' },
      },
    })
    const { light, dark } = lastConfigure()
    expect(light).toMatchObject({
      background: 0x10af8dff,
      title: 0x16151dff,
      titleFont: 'Avenir-Heavy',
      messageFont: '',
      iconFont: 'Icons',
    })
    expect(dark).toMatchObject({
      background: 0x1c1a27ff,
      cornerRadius: 8,
      borderColor: 0xffffffff,
      borderWidth: 1,
      glass: true,
      glassTint: 0x00000080,
    })
  })

  test('stores presets, position and duration for later toasts', () => {
    const presets = { success: { icon: 'check-circle' } }
    configureToasts({ presets, position: 'bottom', duration: 'persistent' })
    expect(getToastConfiguration()).toMatchObject({ configured: true, presets, position: 'bottom', duration: 0 })
  })

  test('resets omitted settings to the defaults on a later call', () => {
    configureToasts({ presets: { success: {} }, position: 'bottom', duration: 1000 })
    configureToasts()
    expect(getToastConfiguration()).toMatchObject({ presets: {}, position: 'top', duration: 3000 })
  })

  test.each([
    ['titleSize', 0],
    ['messageSize', -1],
    ['iconSize', Number.NaN],
    ['cornerRadius', -0.5],
    ['borderWidth', Number.POSITIVE_INFINITY],
  ])('rejects %s of %p', (key, value) => {
    expect(() => configureToasts({ style: { light: { [key]: value } } })).toThrow(/font sizes must be positive/)
  })

  test.each([-0.1, 1.1, Number.NaN])('rejects shadowOpacity of %p', (shadowOpacity) => {
    expect(() => configureToasts({ style: { dark: { shadowOpacity } } })).toThrow('between 0 and 1')
  })

  test.each([-1, Number.POSITIVE_INFINITY])('rejects shadowRadius of %p', (shadowRadius) => {
    expect(() => configureToasts({ style: { light: { shadowRadius } } })).toThrow('shadow radius')
  })

  test('rejects invalid colours and durations', () => {
    expect(() => configureToasts({ style: { light: { background: 'nope' } } })).toThrow('Invalid toast color')
    expect(() => configureToasts({ style: { dark: { borderColor: 'nope' } } })).toThrow('Invalid toast color')
    expect(() => configureToasts({ duration: -5 })).toThrow('finite, nonnegative')
  })

  test('leaves the native style and stored settings alone when the options are invalid', () => {
    configureToasts({ position: 'bottom' })
    const before = native.callsTo('configure').length
    expect(() => configureToasts({ position: 'top', duration: Number.NaN })).toThrow()
    expect(native.callsTo('configure')).toHaveLength(before)
    expect(getToastConfiguration().position).toBe('bottom')
  })
})

describe('setToastInsets', () => {
  test('forwards the bottom inset', () => {
    setToastInsets({ bottom: 0 })
    setToastInsets({ bottom: 64 })
    expect(native.callsTo('setBottomInset').map((call) => call.inset)).toEqual([0, 64])
  })

  test.each([-1, Number.NaN, Number.POSITIVE_INFINITY])('rejects a bottom inset of %p', (bottom) => {
    expect(() => setToastInsets({ bottom })).toThrow('bottom inset')
    expect(native.callsTo('setBottomInset')).toHaveLength(0)
  })
})

describe('registerToastIconFont', () => {
  test('forwards the name and font bytes', () => {
    const data = new ArrayBuffer(8)
    registerToastIconFont('Icons', data)
    expect(native.callsTo('registerIconFont')).toEqual([{ method: 'registerIconFont', name: 'Icons', data }])
  })

  test('rejects an empty name', () => {
    expect(() => registerToastIconFont('', new ArrayBuffer(8))).toThrow('must not be empty')
    expect(native.callsTo('registerIconFont')).toHaveLength(0)
  })
})
