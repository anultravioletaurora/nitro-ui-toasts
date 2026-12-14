# NitroUI Toast Example

This app is a manual smoke-test project for the local `nitro-ui-toasts` module.

## Run

From the repository root, install the workspace dependencies:

```sh
bun install
```

Then start the example on a simulator or device:

```sh
cd example
bun run ios
# or
bun run android
```

## Smoke-test checklist

- **Show success / error:** confirm each toast displays its title, message,
  preset icon, tint, and haptic feedback.
- **Update a persistent toast:** confirm the loading toast remains visible and
  changes to a success toast after the delay.
- **Show bottom toast:** confirm it appears at the bottom and dismisses after
  its duration.
- **iOS motion:** confirm top toasts drop in from above and bottom toasts rise
  into place, with a spring transition.
- **Dismiss current toast:** confirm the visible toast disappears immediately.
- **Replace and swipe:** show another toast while one is visible, then swipe or
  tap the visible toast to dismiss it.
- **Theme:** change the device appearance between light and dark and verify the
  configured palette follows it.

The root `bun run test` command exercises the pure TypeScript option-resolution
and validation logic. `bun run typecheck` in this directory checks the example
app's TypeScript.
