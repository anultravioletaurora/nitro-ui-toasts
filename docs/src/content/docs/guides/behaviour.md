---
title: Behaviour and accessibility
description: Queueing, gestures, haptics, screen readers and insets.
sidebar:
  order: 4
---

## One at a time

A new toast replaces the visible one. Queueing is not implemented.

## Gestures

Swiping a toast dismisses it natively. Tapping dismisses it too, unless the
toast was shown with an `onPress`, in which case the tap runs that callback.

## Haptics

Each preset can play a native haptic: `UINotificationFeedbackGenerator` on iOS, and `HapticFeedbackConstants` or `VibrationEffect` on Android.

## Screen readers

- Every toast is announced with the platform's screen-reader announcement API.
- Toasts stay up longer while a screen reader is running.

## Insets

Bottom toasts respect native system insets. You can add a custom inset, such as a tab bar or a mini player:

```ts
setToastInsets({ bottom: tabBarHeight + miniPlayerHeight })
```

The first release accepts bottom insets through `setToastInsets`. Automatic
inset discovery from Dorisha is not implemented yet.

## Testing

Run the example app on iOS or Android and use its buttons to exercise success,
error, persistent/update, bottom-placement, and dismiss behavior. See
`example/README.md` for setup and commands.
