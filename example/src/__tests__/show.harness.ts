import { afterEach, beforeEach, describe, expect, it } from 'nitro-ui-harness'
import { configureToasts, toast, type ToastOptions } from 'nitro-ui-toasts'
import { resetToasts, settle } from './reset'

beforeEach(() => {
  configureToasts({
    presets: {
      success: { icon: 'check-circle', tint: '#22c55e', haptic: 'success' },
      error: { icon: 'alert', tint: { light: '#dc2626', dark: '#f87171' }, haptic: 'error', duration: 5000 },
      info: { icon: 'information' },
      love: { icon: 'heart', tint: 'hotpink' },
    },
  })
})
afterEach(resetToasts)

describe('toast.show', () => {
  it('shows a toast and returns its ID', async () => {
    const id = toast.show({ title: 'Saved' })
    expect(id).toMatch(/^toast-\d+$/)
    await settle()
  })

  const cases: Record<string, ToastOptions> = {
    'a message': { title: 'Saved', message: 'Your changes are ready.' },
    'a long title and message': {
      title: 'A title long enough that it has to wrap onto a second line on a phone',
      message: 'And a message that is longer still, so the card has to grow to fit all of it in. '.repeat(3),
    },
    'emoji and right-to-left text': { title: 'تم الحفظ ✅', message: 'שלום 👋' },
    'the success preset': { preset: 'success', title: 'Saved' },
    'the error preset with per-appearance tints': { preset: 'error', title: 'Could not save' },
    'the info preset': { preset: 'info', title: 'Heads up' },
    'the heart icon': { preset: 'love', title: 'Liked' },
    'the loading spinner': { preset: 'loading', title: 'Uploading' },
    'a text icon': { title: 'Custom', icon: '★' },
    'an icon tint without a preset': { title: 'Tinted', icon: 'alert', tint: 'orange' },
    'the bottom edge': { title: 'Bottom', position: 'bottom' },
    'a persistent toast': { title: 'Stays', duration: 'persistent' },
    'a zero duration': { title: 'Also stays', duration: 0 },
    'a pressable toast': { title: 'Tap me', onPress: () => {} },
  }
  for (const [name, options] of Object.entries(cases)) {
    it(`shows ${name}`, async () => {
      expect(() => toast.show(options)).not.toThrow()
      await settle()
    })
  }

  for (const haptic of ['none', 'light', 'medium', 'heavy', 'success', 'warning', 'error'] as const) {
    it(`plays the ${haptic} haptic`, async () => {
      expect(() => toast.show({ title: haptic, haptic })).not.toThrow()
      await settle(100)
    })
  }

  it('replaces the toast on screen', async () => {
    toast.show({ title: 'First', duration: 'persistent' })
    await settle()
    toast.show({ title: 'Second', position: 'bottom' })
    await settle()
  })

  it('shows toasts in quick succession', async () => {
    for (let index = 0; index < 20; index++) toast.show({ title: `Toast ${index}` })
    await settle()
  })

  it('lets a short toast dismiss itself', async () => {
    toast.show({ title: 'Brief', duration: 200 })
    await settle(800)
  })

  it('rejects invalid options before reaching native code', () => {
    expect(() => toast.show({ title: 'Nope', preset: 'missing' })).toThrow('Unknown toast preset')
    expect(() => toast.show({ title: 'Nope', tint: 'not-a-colour' })).toThrow('Invalid toast color')
    expect(() => toast.show({ title: 'Nope', duration: -1 })).toThrow('finite, nonnegative')
  })
})

describe('toast.update', () => {
  it('turns a loading toast into a success toast', async () => {
    const id = toast.show({ preset: 'loading', title: 'Uploading', duration: 'persistent' })
    await settle()
    toast.update(id, { preset: 'success', title: 'Upload complete' })
    await settle()
  })

  it('moves a toast to the other edge', async () => {
    const id = toast.show({ title: 'Top', duration: 'persistent' })
    await settle()
    toast.update(id, { title: 'Bottom', position: 'bottom', duration: 'persistent' })
    await settle()
  })

  it('adds and removes a press handler', async () => {
    const id = toast.show({ title: 'Plain', duration: 'persistent' })
    await settle()
    toast.update(id, { title: 'Pressable', onPress: () => {}, duration: 'persistent' })
    await settle(100)
    toast.update(id, { title: 'Plain again', duration: 'persistent' })
    await settle(100)
  })

  it('does nothing for a toast that is no longer shown', async () => {
    const id = toast.show({ title: 'Gone soon' })
    toast.dismiss(id)
    await settle()
    expect(() => toast.update(id, { title: 'Too late' })).not.toThrow()
    expect(() => toast.update('never-shown', { title: 'Never' })).not.toThrow()
  })
})

describe('toast.dismiss', () => {
  it('hides a toast by ID', async () => {
    const id = toast.show({ title: 'Bye', duration: 'persistent' })
    await settle()
    toast.dismiss(id)
    await settle()
  })

  it('hides whichever toast is showing', async () => {
    toast.show({ title: 'Bye', position: 'bottom', duration: 'persistent' })
    await settle()
    toast.dismiss()
    await settle()
  })

  it('leaves the toast alone when the ID is another one', async () => {
    toast.show({ id: 'kept', title: 'Still here', duration: 'persistent' })
    await settle()
    expect(() => toast.dismiss('other')).not.toThrow()
    await settle()
  })

  it('does nothing when no toast is showing', () => {
    expect(() => toast.dismiss()).not.toThrow()
    expect(() => toast.dismiss('nothing')).not.toThrow()
  })

  it('dismisses a toast mid-animation', async () => {
    toast.show({ title: 'Blink', duration: 'persistent' })
    toast.dismiss()
    await settle()
  })
})
