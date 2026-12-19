import { beforeEach, mock } from 'bun:test'
import { processColor } from '../../node_modules/nitro-ui-renderer/src/ColorValue'
import { native, NativeToasts } from './native'

// The renderer's entry point loads native modules; the unit tests only need its colour parsing.
mock.module('nitro-ui-renderer', () => ({ processColor }))
// Stands in for the Nitro hybrid object so the JS layer can run without a device.
mock.module('../../src/NativeToasts.nitro', () => ({ NativeToasts }))

beforeEach(() => native.reset())
