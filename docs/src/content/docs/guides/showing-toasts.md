---
title: Showing toasts
description: show, update, dismiss, promise, actions and the useToast hook.
sidebar:
  order: 1
---

## show

```ts
const id = toast.show({
	preset: 'success',         // or any preset you declared
	title: 'Saved',
	message: 'Playlist updated',
	icon: 'check-circle',      // overrides the preset's icon
	haptic: 'success',         // overrides the preset's haptic
	duration: 4000,            // ms; 'persistent' keeps it until dismissed
	position: 'bottom',        // 'top' | 'bottom'
	id: 'save',                // reuse an id to replace that toast in place
})
```

Call `toast.show` while the app has an active foreground window.

## update and dismiss

```ts
const id = toast.show({ preset: 'loading', title: 'Uploading…', duration: 'persistent' })
toast.update(id, { preset: 'success', title: 'Uploaded', duration: 2500 })
toast.dismiss(id)
toast.dismiss()        // whatever is showing
```

`update` changes the matching visible toast in place. Unknown IDs are ignored.

## promise

:::caution[Planned]
Promise toasts are not in the initial release.
:::

```ts
toast.promise(upload(file), {
	loading: 'Uploading…',
	success: (result) => `Uploaded ${result.name}`,
	error: (e) => ({ title: 'Upload failed', message: e.message }),
})
```

One toast morphs from a spinner to a check or a cross. For anything that runs longer than about ten seconds, use a Live Activity from [nitro-ui-widgets](https://anultravioletaurora.github.io/nitro-ui-widgets/) instead.

## Actions and taps

:::caution[Planned]
Toast actions and JavaScript tap callbacks are not in the initial release.
:::

```ts
toast.show({
	preset: 'error',
	title: 'Upload failed',
	action: { label: 'Retry', onPress: retry },
	onPress: openUploads,
})
```

A toast with an action stays until someone acts on it or dismisses it, so nobody misses it while a screen reader is speaking.

## useToast

:::caution[Planned]
The React hook is not in the initial release.
:::

```tsx
const { visible, id, show, dismiss } = useToast()
```

The same functions, plus the visible toast's state, for components that react to it. For example, raise a floating button while a bottom toast is up.
