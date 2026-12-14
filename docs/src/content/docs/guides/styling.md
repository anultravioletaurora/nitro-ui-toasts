---
title: Styling and presets
description: Theme colours, fonts, icon names and presets.
sidebar:
  order: 2
---

Toast appearance is configured globally with `configureToasts`. Light and dark
styles contain colours, optional native font names, font sizes, and a
numeric corner radius. Colours and tints take any NitroUI `ColorValue`: hex,
`rgb()`/`rgba()`, `hsl()`, a named colour, a `0xRRGGBBAA` number, or a theme
colour such as `theme.background`.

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

## Colours

Pass theme colours straight through; there is no need to convert them to hex
first. Tints take the same values, one for both appearances or one per
appearance.

```ts
dorishaToasts(dorisha, {
	style: (theme) => ({
		background: theme.background,
		title: theme.foreground,
		message: theme['muted-foreground'],
	}),
	presets: (themes) => ({
		success: { icon: 'check-circle', tint: '#22c55e' },
		error: { icon: 'alert', tint: 'rgb(240, 83, 63)' },
		info: { icon: 'i', tint: { light: themes.light.primary, dark: themes.dark.primary } },
	}),
})
```

![A hex, an rgb() and a theme tint on iPhone and Pixel](/nitro-ui-toasts/media/colours.gif)

## Border and shadow

`borderColor` and `borderWidth` outline the card; the border is off until
`borderWidth` is above 0. `shadowColor` sets the card's drop shadow colour
(default black). A light shadow helps a dark card stand out on a dark screen;
Android draws shadow colours on API 28 and later.

`shadowOpacity` sets how strong the shadow is, from 0 to 1 (default 0.16).
A stronger shadow helps the card stand out against a dark screen. Android caps
how dark an elevation shadow can be, so values above the default raise the
card's elevation instead: the shadow spreads further but darkens only slightly.
Values below the default fade the shadow colour.

`shadowRadius` sets how far the shadow spreads, in points (default 16). A larger
radius gives a softer, more diffuse shadow. Android has no separate blur, so it
scales the card's elevation with the radius.

```ts
configureToasts({
	style: {
		light: { borderColor: '#e4e2ec', borderWidth: 1 },
		dark: { background: '#1c1a27', shadowOpacity: 0.5, shadowRadius: 24 },
	},
})
```

Each recording shows iPhone on the left and Pixel on the right, in dark mode.

The default shadow (`shadowOpacity: 0.16`, `shadowRadius: 16`) all but
disappears against a dark screen:

![The default shadow on iPhone and Pixel in dark mode](/nitro-ui-toasts/media/shadow-default.gif)

`shadowOpacity: 0.5` lifts the card off the screen. On Android the shadow
spreads further rather than getting much darker:

![shadowOpacity 0.5 on iPhone and Pixel in dark mode](/nitro-ui-toasts/media/shadow-stronger.gif)

Adding `shadowRadius: 32` diffuses it into a softer glow:

![shadowOpacity 0.5 with shadowRadius 32 on iPhone and Pixel in dark mode](/nitro-ui-toasts/media/shadow-softer.gif)

## Liquid Glass

On iOS 26 and later, `glass: true` draws the card on Liquid Glass, like the
system's notices when AirPods connect or an Apple Pencil reconnects. The glass
replaces `background`; `glassTint` tints it. Android and earlier iOS versions
keep the solid `background`, so set one either way.

```ts
configureToasts({
	style: {
		light: { glass: true },
		dark: { glass: true, glassTint: 'rgba(28, 26, 39, 0.4)' },
	},
})
```

![A Liquid Glass toast on iPhone, with the solid card on Pixel](/nitro-ui-toasts/media/glass.gif)

## Material 3 snackbars

On Android, `snackbar: true` draws toasts as Material 3 snackbars: at the
bottom of the screen whatever their `position`, 4dp corners, 14sp text, no
icon, and swiped away sideways. Following Material 3, the colours invert your
style: `title` fills the snackbar and `background` colours its text. The corner
radius, border and shadow options don't apply. iOS ignores it, so pair it with
`glass` for each platform's own look:

```ts
dorishaToasts(dorisha, {
	style: (theme) => ({
		background: theme.background,
		title: theme.foreground,
		message: theme['muted-foreground'],
		glass: true,
		snackbar: true,
	}),
})
```

`setToastInsets` lifts snackbars above a tab bar or mini player too.

![Liquid Glass at the top of an iPhone and a Material 3 snackbar at the bottom of a Pixel](/nitro-ui-toasts/media/native.gif)

## Icon fonts

Register an icon font once and name it in `font.icon` to render glyphs from it,
such as Material Design Icons, instead of plain text. `iconSize` controls the
glyph's point size (default 19).

```ts
import mdiFont from '@nitro-ui-vector-icons/material-design-icons/fonts/MaterialDesignIcons.ttf'

registerToastIconFont('MaterialDesignIcons', mdiFont)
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

`loading` is built in: a native spinner tinted with your accent. The icon names
`check-circle`, `alert`, `information`, and `heart` map to built-in text symbols;
other strings are displayed as text, or as glyphs of a registered icon font.

Per-toast options can override the preset's `icon`, `tint`, `haptic`, `duration`,
and `position`. Layout and typography are configured globally.
