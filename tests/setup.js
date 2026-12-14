import { mock } from 'bun:test'
import { processColor } from '../node_modules/nitro-ui-renderer/src/ColorValue'

mock.module('nitro-ui-renderer', () => ({ processColor }))
