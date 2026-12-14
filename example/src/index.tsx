import { registerApp } from 'nitro-ui-renderer'
import { App } from './App'
import { DorishaProvider } from 'dorisha/theme'
import dorisha from './dorisha'

registerApp(() => (
  <DorishaProvider config={dorisha}>
    <App />
  </DorishaProvider>
))
