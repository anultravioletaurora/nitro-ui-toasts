---
title: Presentation
description: Native capsule toast presentation.
sidebar:
  order: 3
---

The presenter shows one toast at a time in a native overlay above the active
NitroUI window. A new toast replaces the current one. On iOS, the centered
Drop-inspired card springs in from the selected edge and supports top or
bottom placement. Android keeps the custom native overlay and the same
placement options.

The iOS presentation is inspired by
[Drops](https://github.com/omaralbeik/Drops), but this module has its own
implementation. It is not a Dynamic Island or Live Activity integration.

```ts
configureToasts({ position: 'top' })
toast.show({ title: 'Copied', position: 'bottom' })
```

Android camera-cutout effects, system notifications, actions, and large-screen
placement are not implemented.
