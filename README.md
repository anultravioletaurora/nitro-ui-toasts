# nitro-ui-toasts

Native, themeable toast notifications for NitroUI, implemented as a Nitro `bare`
module. Swift and Kotlin own presentation, animation, haptics, and accessibility;
JavaScript provides the API and forwards theme configuration.

## Install

```sh
bun add nitro-ui-toasts@0.5.1
```

Add the module to NitroUI's native module list and prepare the app:

```json
{
  "modules": ["node_modules/nitro-ui-toasts"]
}
```

## Configure and show a toast

```ts
import { configureToasts, toast } from 'nitro-ui-toasts'

configureToasts({
  style: {
    light: { background: '#ffffff', title: '#16151d', message: '#615d72' },
    dark: { background: '#1c1a27', title: '#f3f2f8', message: '#a9a5b8' },
  },
  presets: {
    success: { icon: 'check-circle', tint: '#22c55e', haptic: 'success' },
    error: { icon: 'alert', tint: '#f0533f', haptic: 'error' },
  },
})

toast.show({ preset: 'success', title: 'Saved', message: 'Playlist updated' })
```

Presets and per-toast options accept a single `tint`, or one per appearance with
`tint: { light, dark }`. A toast shown with an `onPress` runs it when tapped
instead of dismissing.

## Icon fonts

Register an icon font once to render glyphs, such as Material Design Icons,
instead of plain text:

```ts
import { configureToasts, registerToastIconFont, toast } from 'nitro-ui-toasts'

registerToastIconFont('MaterialDesignIcons', fontData)
configureToasts({
  style: {
    light: { font: { icon: 'MaterialDesignIcons' }, iconSize: 22 },
    dark: { font: { icon: 'MaterialDesignIcons' }, iconSize: 22 },
  },
  presets: {
    success: { icon: '\u{F012C}', tint: '#22c55e', haptic: 'success' }, // mdi-check
  },
})
```

The initial release includes top/bottom capsule toasts, update/dismiss, themes,
presets, swipe-to-dismiss, native haptics, and screen-reader announcements.
Release 0.2.0 adds icon fonts, per-appearance tints, and tap callbacks.
Release 0.3.0 adds card borders and shadow colours.
Release 0.4.0 adds shadow opacity and radius, and takes any NitroUI colour value for colours and tints.
Release 0.5.0 adds Liquid Glass cards on iOS 26 and Material 3 snackbars on Android.
Release 0.5.1 throws on invalid icon fonts on Android, as iOS already did.
The iOS card uses a centered, Drop-inspired layout and springs in from the
selected edge. Android keeps the custom native overlay and its full feature
set. This is not a Dynamic Island or Live Activity integration. Camera cutout
presenters, labelled actions, promise toasts, queueing, and richer material
surfaces are not implemented yet.

## Dorisha

Use the optional `dorishaToasts()` adapter to derive toast styles from Dorisha's
active palette and mode:

```ts
import { dorishaToasts } from 'nitro-ui-toasts/dorisha'
import dorisha from './dorisha'

const unsubscribe = dorishaToasts(dorisha, {
  style: (theme) => ({
    background: String(theme.background),
    title: String(theme.foreground),
    message: String(theme['muted-foreground']),
  }),
})
```

Call the returned unsubscribe function if the adapter should stop following
Dorisha settings.

## Testing

Unit tests cover the JavaScript layer against a stand-in for the native module.
Each file runs in its own process:

```sh
bun run test
```

Harness tests run inside the example app on a simulator or emulator, against the
real native presenters. They live in `example/src/__tests__/*.harness.ts(x)`:

```sh
cd example
bun run test:ios
bun run test:android
```

CI runs every unit and harness test file as its own job, so each shows up as a
separate check on a pull request.
