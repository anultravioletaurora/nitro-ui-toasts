---
title: Using it with Dorisha
description: Derive toast colours and presets from your Dorisha theme.
sidebar:
  order: 5
---

nitro-ui-toasts works without [Dorisha](https://github.com/anultravioletaurora/Dorisha).
When both are installed, `dorishaToasts()` follows the app's active palette and
appearance:

```ts title="src/toasts.ts"
import { dorishaToasts } from 'nitro-ui-toasts/dorisha'
import dorisha from './dorisha'

const unsubscribe = dorishaToasts(dorisha, {
	style: (theme) => ({
		background: String(theme.background),
		title: String(theme.foreground),
		message: String(theme['muted-foreground']),
	}),
	presets: {
		success: { icon: 'check-circle', tint: '#22c55e', haptic: 'success' },
		error: { icon: 'alert', tint: '#f0533f', haptic: 'error' },
	},
})
```

The adapter watches Dorisha's settings source and reconfigures the native style
when the selected palette or appearance changes. Return-value cleanup is
available if the adapter should stop observing.

Toast font names can be provided by the style callback, using the native font
name registered by NitroUI. Materials, custom icon rendering, automatic insets,
and large-screen placement are not part of this adapter yet.
