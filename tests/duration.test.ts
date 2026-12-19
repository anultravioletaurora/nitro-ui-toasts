import { describe, expect, test } from 'bun:test'
import { toMilliseconds } from '../src/duration'

describe('toMilliseconds', () => {
  test('passes finite, nonnegative durations through', () => {
    expect(toMilliseconds(0)).toBe(0)
    expect(toMilliseconds(1800)).toBe(1800)
    expect(toMilliseconds(2.5)).toBe(2.5)
  })

  test('maps persistent to 0, which the presenters read as no timer', () => {
    expect(toMilliseconds('persistent')).toBe(0)
  })

  test('rejects negative and non-finite durations', () => {
    for (const duration of [-1, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(() => toMilliseconds(duration)).toThrow(RangeError)
    }
  })
})
