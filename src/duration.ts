import type { ToastDuration } from './types'

export function toMilliseconds(duration: ToastDuration): number {
  if (duration === 'persistent') return 0
  if (!Number.isFinite(duration) || duration < 0) {
    throw new RangeError('Toast duration must be a finite, nonnegative number.')
  }
  return duration
}
