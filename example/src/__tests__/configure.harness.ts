import { afterEach, describe, expect, it } from 'nitro-ui-harness'
import { configureToasts, setToastInsets, toast, type ToastStyle } from 'nitro-ui-toasts'
import { resetToasts, settle } from './reset'

afterEach(resetToasts)

const styles: Record<string, Partial<ToastStyle>> = {
  'the built-in style': {},
  'custom colours and sizes': {
    background: '#10af8d',
    title: 'white',
    message: 'rgba(255, 255, 255, 0.8)',
    titleSize: 17,
    messageSize: 14,
    iconSize: 22,
    cornerRadius: 0,
  },
  'a border': { borderColor: '#6842d8', borderWidth: 2 },
  'a strong, wide shadow': { shadowColor: '#ffffff', shadowOpacity: 1, shadowRadius: 40 },
  'no shadow': { shadowOpacity: 0, shadowRadius: 0 },
  'named fonts': { font: { title: 'Georgia', message: 'Courier', icon: 'NotRegistered' } },
  'glass': { glass: true },
  'tinted glass': { glass: true, glassTint: '#6842d880' },
  'snackbars': { snackbar: true },
}

describe('configureToasts', () => {
  for (const [name, style] of Object.entries(styles)) {
    it(`applies ${name} to a visible toast`, async () => {
      toast.show({ title: 'Styled', message: name, duration: 'persistent' })
      await settle()
      expect(() => configureToasts({ style: { light: style, dark: style } })).not.toThrow()
      await settle()
    })
  }

  it('styles light and dark independently', async () => {
    configureToasts({ style: { light: { background: 'white' }, dark: { background: 'black', glass: true } } })
    toast.show({ title: 'Light or dark' })
    await settle()
  })

  it('takes every position and duration default', async () => {
    for (const position of ['top', 'bottom'] as const) {
      for (const duration of [500, 'persistent'] as const) {
        configureToasts({ position, duration })
        toast.show({ title: `${position}, ${duration}` })
        await settle(100)
      }
    }
  })
})

describe('setToastInsets', () => {
  it('moves a visible bottom toast', async () => {
    toast.show({ title: 'Above the tab bar', position: 'bottom', duration: 'persistent' })
    await settle()
    for (const bottom of [0, 49, 120, 0]) {
      expect(() => setToastInsets({ bottom })).not.toThrow()
      await settle(100)
    }
  })

  it('applies before any toast is shown', () => {
    expect(() => setToastInsets({ bottom: 80 })).not.toThrow()
  })
})
