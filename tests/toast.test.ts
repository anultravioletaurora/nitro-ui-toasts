import { describe, expect, test } from 'bun:test'
import { toast } from '../src/toast'
import { configureToasts, getToastConfiguration } from '../src/toasts'
import { native } from './support/native'

// Runs first: every other test in the file has configured toasts by the time it runs.
test('configures the built-in style before the first toast', () => {
  expect(getToastConfiguration().configured).toBe(false)
  toast.show({ title: 'First' })
  expect(native.calls.map((call) => call.method)).toEqual(['configure', 'show'])
  expect(getToastConfiguration().configured).toBe(true)
})

describe('toast.show', () => {
  test('returns a new generated ID for each toast', () => {
    const first = toast.show({ title: 'One' })
    const second = toast.show({ title: 'Two' })
    expect(first).toMatch(/^toast-\d+$/)
    expect(second).toMatch(/^toast-\d+$/)
    expect(second).not.toBe(first)
    expect(native.callsTo('show').map((call) => call.options.id)).toEqual([first, second])
  })

  test('uses the given ID', () => {
    expect(toast.show({ id: 'upload', title: 'Uploading' })).toBe('upload')
    expect(native.callsTo('show')[0]?.options.id).toBe('upload')
  })

  test('does not configure again once configured', () => {
    toast.show({ title: 'Again' })
    expect(native.callsTo('configure')).toHaveLength(0)
  })

  test('resolves options against the configured presets and defaults', () => {
    configureToasts({
      presets: { success: { icon: 'check-circle', tint: '#22c55e', haptic: 'success' } },
      position: 'bottom',
      duration: 1200,
    })
    toast.show({ preset: 'success', title: 'Saved', message: 'All done' })
    expect(native.callsTo('show')[0]?.options).toEqual({
      id: expect.stringMatching(/^toast-\d+$/),
      title: 'Saved',
      message: 'All done',
      icon: 'check-circle',
      tint: 0x22c55eff,
      tintDark: undefined,
      haptic: 'success',
      duration: 1200,
      position: 'bottom',
      pressable: false,
    })
    configureToasts()
  })

  test('throws before reaching native code when the options are invalid', () => {
    expect(() => toast.show({ preset: 'missing', title: 'Nope' })).toThrow('Unknown toast preset')
    expect(() => toast.show({ id: '', title: 'Nope' })).toThrow('must not be empty')
    expect(native.callsTo('show')).toHaveLength(0)
  })
})

describe('toast.update', () => {
  test('replaces the toast with this ID in place', () => {
    const id = toast.show({ preset: 'loading', title: 'Uploading', duration: 'persistent' })
    toast.update(id, { title: 'Uploaded', icon: 'check-circle' })
    const [update] = native.callsTo('update')
    expect(update?.id).toBe(id)
    expect(update?.options).toMatchObject({ id, title: 'Uploaded', icon: 'check-circle', duration: 3000 })
  })

  test('keeps the ID it was given over one in the options', () => {
    toast.update('upload', { id: 'other', title: 'Done' })
    expect(native.callsTo('update')[0]).toMatchObject({ id: 'upload', options: { id: 'upload' } })
  })

  test('rejects an empty ID', () => {
    expect(() => toast.update('', { title: 'Done' })).toThrow('must not be empty')
    expect(native.callsTo('update')).toHaveLength(0)
  })
})

describe('toast.dismiss', () => {
  test('dismisses one toast, or whichever is showing', () => {
    toast.dismiss('upload')
    toast.dismiss()
    expect(native.callsTo('dismiss').map((call) => call.id)).toEqual(['upload', ''])
  })

  test('rejects an empty ID', () => {
    expect(() => toast.dismiss('')).toThrow('must not be empty')
    expect(native.callsTo('dismiss')).toHaveLength(0)
  })
})

describe('onPress', () => {
  test('registers the native press handler once', () => {
    toast.show({ title: 'One', onPress: () => {} })
    toast.show({ title: 'Two', onPress: () => {} })
    toast.show({ title: 'Three', onPress: () => {} })
    expect(native.callsTo('setPressHandler')).toHaveLength(1)
    expect(native.pressHandler).toBeDefined()
  })

  test('calls the onPress of the toast that was tapped', () => {
    let pressed = 0
    const id = toast.show({ title: 'Copied', onPress: () => pressed++ })
    native.press(id)
    expect(pressed).toBe(1)
  })

  test('ignores taps on a toast that has since been replaced', () => {
    let pressed = 0
    const first = toast.show({ title: 'First', onPress: () => pressed++ })
    toast.show({ title: 'Second', onPress: () => {} })
    native.press(first)
    expect(pressed).toBe(0)
  })

  test('forgets the handler when a toast is updated without one', () => {
    let pressed = 0
    const id = toast.show({ title: 'Copied', onPress: () => pressed++ })
    toast.update(id, { title: 'Still copied' })
    native.press(id)
    expect(pressed).toBe(0)
  })

  test('uses the new handler when a toast is updated with one', () => {
    const presses: string[] = []
    const id = toast.show({ title: 'Copied', onPress: () => presses.push('old') })
    toast.update(id, { title: 'Open', onPress: () => presses.push('new') })
    native.press(id)
    expect(presses).toEqual(['new'])
  })
})
