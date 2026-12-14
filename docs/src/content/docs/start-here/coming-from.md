---
title: Coming from…
description: How Sonner, Burnt and react-native-toast-message map onto nitro-ui-toasts.
sidebar:
  order: 3
---

## Sonner

| Sonner | nitro-ui-toasts |
| --- | --- |
| `toast('Saved')` | `toast.show({ title: 'Saved' })` |
| `toast.success()`, `toast.error()` | `toast.show({ preset: 'success', title: 'Saved' })`, or your own presets |
| `toast.promise(p, { loading, success, error })` | not implemented yet |
| `toast.dismiss(id)` | `toast.dismiss(id)` |
| `<Toaster />` | not needed: `configureToasts()` once |
| custom JSX | not supported; see [Open questions](../../project/open-questions/) |

## Burnt

| Burnt | nitro-ui-toasts |
| --- | --- |
| `Burnt.toast({ title, preset })` | `toast.show({ title, preset })` |
| `Burnt.alert()` | not yet |
| the system look | your look, drawn just as natively |

## react-native-toast-message

| toast-message | nitro-ui-toasts |
| --- | --- |
| `Toast.show({ type, text1, text2 })` | `toast.show({ preset, title, message })` |
| `<Toast config={…} />` with custom components | `configureToasts({ style, presets })` with a native layout |
| rendered in the React tree | rendered in its own native window, above modals and sheets |
