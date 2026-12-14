---
title: Architecture
description: The JavaScript API, the style bridge and the native presenters.
sidebar:
  order: 1
---

```
nitro-ui-toasts
├─ nitro-ui-toasts          toast, configureToasts, setToastInsets (TypeScript)
├─ nitro-ui-toasts/dorisha  dorishaToasts adapter (optional)
└─ native module            presenters, windows, gestures, haptics, announcements (Nitro module, Swift + Kotlin)
```

## The style bridge

1. `configureToasts` resolves light and dark styles into flat, serialisable
   native values: 0xRRGGBBAA colour numbers, font names, sizes, and corner radius.
2. The configuration is sent to the native module, and Dorisha can send an
   updated configuration when its settings change.
3. `toast.show` sends content and resolved per-toast options; `update` and
   `dismiss` address a toast by ID.

This keeps each call tiny and lets native code restyle a visible toast without JavaScript.

## Presenters

The iOS and Android presenters each own one native overlay and its animation,
gestures, haptics, accessibility behavior, and timeout. A new toast replaces
the current toast.
