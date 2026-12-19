import { describe, expect, it } from 'nitro-ui-harness'
import { registerToastIconFont } from 'nitro-ui-toasts'

describe('registerToastIconFont', () => {
  it('rejects bytes that are not a font', () => {
    const notAFont = new TextEncoder().encode('definitely not a TrueType font').buffer as ArrayBuffer
    expect(() => registerToastIconFont('Broken', notAFont)).toThrow()
  })

  it('rejects an empty name before reaching native code', () => {
    expect(() => registerToastIconFont('', new ArrayBuffer(4))).toThrow('must not be empty')
  })
})
