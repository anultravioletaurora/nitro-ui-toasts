import { afterEach, describe, expect, it, render, spyOn, waitFor } from 'nitro-ui-harness'
import { DorishaProvider } from 'dorisha/theme'
import { View, type ViewRef } from 'nitro-ui-renderer'
import { App } from '../App'
import dorisha from '../dorisha'
import { resetToasts } from './reset'

afterEach(resetToasts)

describe('example app', () => {
  it('renders without errors', async () => {
    const errors = spyOn(console, 'error')
    let root: ViewRef | null = null
    await render(
      <DorishaProvider config={dorisha}>
        <View
          ref={(node) => {
            root = node
          }}
          layout={{ flex: 1 }}
        >
          <App />
        </View>
      </DorishaProvider>,
    )
    await waitFor(() => expect(root!.getFrame().height).toBeGreaterThan(0))
    expect(errors.mock.calls).toEqual([])
  })
})
