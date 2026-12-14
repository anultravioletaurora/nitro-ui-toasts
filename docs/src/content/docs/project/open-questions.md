---
title: Open questions
description: Decisions still to make before building.
sidebar:
  order: 3
---

- **Fonts in native code.** Can native code look up a NitroUI-registered font by name on both platforms, or does NitroUI need an API that turns a font asset into a native font handle (`UIFont`, `Typeface`)?
- **Rich content.** Is a fixed native layout (icon, title, message, action, progress) enough? If someone needs custom React content, hosting a NitroUI view in the toast window is possible, but it brings back the rendering cost native toasts avoid.
- **Alerts and action sheets.** Should this library also give `Alert` and the action sheet the same theme, so all transient feedback looks alike?
- **Promise or Live Activity.** Where's the line? Probably "under about ten seconds is a toast".
- **Name.** Check that `nitro-ui-toasts` is free on npm.
