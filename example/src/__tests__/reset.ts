import { configureToasts, setToastInsets, toast } from 'nitro-ui-toasts'

/** Hides any toast and puts the built-in style and insets back, so files and tests don't leak into each other. */
export function resetToasts(): void {
  toast.dismiss()
  configureToasts()
  setToastInsets({ bottom: 0 })
}

/** Gives the native presenter a moment to animate, as a user would see it. */
export const settle = (ms = 300) => new Promise<void>((resolve) => setTimeout(resolve, ms))
