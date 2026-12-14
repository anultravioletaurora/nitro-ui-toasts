---
title: Styling and presets
description: Theme colours, fonts, icon names and presets.
sidebar:
  order: 2
---

Toast appearance is configured globally with `configureToasts`. Light and dark
styles contain hex colours, optional native font names, font sizes, and a
numeric corner radius. Colours accept `#RRGGBB` or `#RRGGBBAA`.

## Style

```ts
configureToasts({
	style: {
		light: {
			background: '#ffffff', title: '#16151d', message: '#615d72',
			font: { title: 'Figtree-SemiBold', message: 'Figtree-Regular' },
			titleSize: 15, messageSize: 13, cornerRadius: 22,
		},
		dark: { background: '#1c1a27', title: '#f3f2f8', message: '#a9a5b8' },
	},
})
```

The native presenter follows the system light/dark appearance. On iOS, visible
toasts also update when the appearance changes. Font names are
resolved by the native platform; font sizes respect the platform's accessibility
text scaling.

## Presets

```ts
configureToasts({
	presets: {
		success: { icon: 'check-circle', tint: '#22c55e', haptic: 'success' },
		error: { icon: 'alert', tint: '#f0533f', haptic: 'error' },
		info: { icon: 'information', tint: '#5146e5' },
		saved: { icon: 'heart', tint: '#ff5c8a', haptic: 'light', duration: 1800 },
	},
})
```

`loading` is built in: a native spinner tinted with your accent. Other supported
icon names include `check-circle`, `alert`, `information`, and `heart`; other
strings are displayed as text.

Per-toast options can override the preset's `icon`, `tint`, `haptic`, `duration`,
and `position`. Layout and typography are configured globally.
