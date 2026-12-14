---
title: Introduction
description: What nitro-ui-toasts is, why its toasts are native, and what it leaves out.
sidebar:
  order: 1
---

nitro-ui-toasts shows toasts in NitroUI apps. Swift and Kotlin draw them in their own overlay, not as JavaScript views in your React tree, and your app still decides how they look: your fonts, colours and icons reach native code as a plain style object.

## Why native

- **They sit above the app's views.** On iOS a toast lives in its own `UIWindow`, and on Android in its own window above the Activity, so it appears above the NitroUI view hierarchy.
- **Nothing to re-render.** Animation, swipe to dismiss, haptics and the screen-reader announcement all happen on the platform side, with no round trip through JavaScript.
- **Themeable native UI.** Configure light and dark colours, font names, sizes, and corner radius; the native presenter applies them.
- **Drop-inspired on iOS.** A centered alert card springs in from the top or bottom edge.

## Prior art

[Burnt](https://github.com/nandorojo/burnt) shows how good native feedback can feel, but you get the system look or nothing. JavaScript toasts such as Sonner and react-native-toast-message can be themed, but don't look or behave natively. nitro-ui-toasts aims for both. See [Coming from…](../coming-from/).

## Why it stays standalone

Toasts have native presentation and lifecycle needs of their own, so the module
doesn't make an app depend on a design system. Any NitroUI app can configure a
plain style object, and the optional Dorisha adapter follows the active palette
and mode. See [Using it with Dorisha](../../guides/with-dorisha/).

## Goals

- A small API for showing, updating, and dismissing a native toast.
- Configurable colours, fonts, sizes, corner radius, presets, and haptics.
- Native motion and screen-reader announcements on each platform.
- Small: one Nitro module, no JavaScript rendering.

## Non-goals

- **Custom React content inside a toast.** The fixed native layout contains an icon, title, and message. See [Open questions](../../project/open-questions/).
- **Long-running progress.** Downloads and timers belong in a Live Activity from [nitro-ui-widgets](https://anultravioletaurora.github.io/nitro-ui-widgets/).
- **Alerts and action sheets**, for now.

## Status

The first implementation provides Drop-inspired iOS cards, custom Android
overlays, themes, presets, and a Dorisha adapter. Android cutout presentation,
actions, promise toasts, and the widgets integration remain planned.
