import { describe, expect, test } from 'bun:test'
import { resolveToastOptions, type ToastOptionDefaults } from '../src/toast-options'

const defaults: ToastOptionDefaults = {
  presets: {
    success: { icon: 'check-circle', tint: '#22c55e', duration: 1800, haptic: 'success' },
  },
  position: 'top',
  duration: 3000,
}

describe('resolveToastOptions', () => {
  test('uses the built-in loading spinner', () => {
    expect(resolveToastOptions(
      { preset: 'loading', title: 'Uploading' },
      defaults,
      'toast-loading',
    )).toMatchObject({
      icon: 'loading',
      duration: 3000,
      haptic: 'none',
    })
  })

  test('uses the configured preset and defaults', () => {
    expect(resolveToastOptions(
      { preset: 'success', title: 'Saved' },
      defaults,
      'toast-1',
    )).toEqual({
      id: 'toast-1',
      title: 'Saved',
      message: '',
      icon: 'check-circle',
      tint: 0x22c55eff,
      tintDark: undefined,
      haptic: 'success',
      duration: 1800,
      position: 'top',
      pressable: false,
    })
  })

  test('resolves per-appearance tints', () => {
    expect(resolveToastOptions(
      { title: 'Saved', tint: { light: '#10af8d', dark: '#57e9c9' } },
      defaults,
      'toast-tints',
    )).toMatchObject({ tint: 0x10af8dff, tintDark: 0x57e9c9ff })
    expect(() => resolveToastOptions(
      { title: 'Saved', tint: { light: '#10af8d', dark: 'not-a-color' } },
      defaults,
      'toast-bad-tint',
    )).toThrow('Invalid toast color')
  })

  test('marks toasts with an onPress as pressable', () => {
    expect(resolveToastOptions(
      { title: 'Copied', onPress: () => {} },
      defaults,
      'toast-press',
    )).toMatchObject({ pressable: true })
  })

  test('allows explicit options to override a preset and preserves persistent duration', () => {
    expect(resolveToastOptions(
      { preset: 'success', title: 'Saved', tint: '#ffffff', duration: 'persistent', position: 'bottom' },
      defaults,
      'toast-2',
    )).toMatchObject({
      tint: 0xffffffff,
      duration: 0,
      position: 'bottom',
    })
  })

  test('rejects unknown presets and invalid values', () => {
    expect(() => resolveToastOptions({ preset: 'missing', title: 'Oops' }, defaults, 'toast-3'))
      .toThrow('Unknown toast preset')
    expect(() => resolveToastOptions({ title: 'Oops', duration: Number.NaN }, defaults, 'toast-4'))
      .toThrow('finite, nonnegative')
    expect(() => resolveToastOptions({ title: 'Oops', tint: 'not-a-color' }, defaults, 'toast-5'))
      .toThrow('Invalid toast color')
    expect(() => resolveToastOptions({ title: 'Oops', id: '' }, defaults, 'toast-6'))
      .toThrow('Toast ID must not be empty')
  })
})
