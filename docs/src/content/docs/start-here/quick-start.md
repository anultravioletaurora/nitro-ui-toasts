---
title: Quick start
description: Install, configure once, and show a toast.
sidebar:
  order: 2
---

## Install

```sh
bun add nitro-ui-toasts@0.1.0
```

It's a Nitro module with `nitro-ui-renderer` as a peer dependency.

Add it to the native module list in `app.json`, then prepare the NitroUI app:

```json
{
  "modules": ["node_modules/nitro-ui-toasts"]
}
```

```sh
bun run nitro-ui prepare
```

## Configure once

```ts title="src/toasts.ts"
import { configureToasts } from 'nitro-ui-toasts'

configureToasts({
	style: {
		light: {
			background: '#ffffff', title: '#16151d', message: '#615d72',
			font: { title: 'Figtree-SemiBold', message: 'Figtree-Regular' },
			titleSize: 15, messageSize: 13, cornerRadius: 22,
		},
		dark: { background: '#1c1a27', title: '#f3f2f8', message: '#a9a5b8' },
	},
	presets: {
		success: { icon: 'check-circle', tint: '#22c55e', haptic: 'success' },
		error: { icon: 'alert', tint: '#f0533f', haptic: 'error' },
	},
	position: 'top',
	duration: 3000,
})
```

Import this file once, near your app's entry point. If you use Dorisha, use [`dorishaToasts()`](../../guides/with-dorisha/) to derive styles from your active theme.

## Show a toast

```ts
import { toast } from 'nitro-ui-toasts'

toast.show({ preset: 'success', title: 'Saved' })
```

Call `toast.show` while the app has an active foreground window. Toasts are
presented natively above the NitroUI app.

## Next

- [Showing toasts](../../guides/showing-toasts/) covers updates, duration and dismissal.
- [Styling](../../guides/styling/) covers theme styles and presets.
