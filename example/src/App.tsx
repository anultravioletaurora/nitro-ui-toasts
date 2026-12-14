import { useMemo } from 'react'
import { Text, TapGestureRecognizer, View, useColorScheme } from 'nitro-ui-renderer'
import { toast } from 'nitro-ui-toasts'
import './toasts'

function ExampleButton({ label, action }: { label: string; action: () => void }) {
  const gestures = useMemo(() => {
    const tap = new TapGestureRecognizer()
    tap.onTap = action
    return [tap]
  }, [action])

  return (
    <Text
      layout={{ width: 280, paddingHorizontal: 18, paddingVertical: 14, marginVertical: 6 }}
      style={{ background: 'rgba(120, 120, 128, 0.16)', cornerRadius: 16 }}
      gestureRecognizers={gestures}
      textAlign="center"
    >
      {label}
    </Text>
  )
}

export function App() {
  const colorScheme = useColorScheme()
  const showSuccess = () => toast.show({ preset: 'success', title: 'Saved', message: 'Your changes are ready.' })
  const showError = () => toast.show({ preset: 'error', title: 'Could not save', message: 'Try again in a moment.' })
  const showPersistent = () => {
    const id = toast.show({ preset: 'loading', title: 'Uploading', duration: 'persistent' })
    setTimeout(() => toast.update(id, { preset: 'success', title: 'Upload complete' }), 1800)
  }
  const showBottom = () => toast.show({ title: 'Bottom toast', position: 'bottom', duration: 5000 })

  return (
    <View layout={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
      <Text fontSize={28} color={colorScheme === 'dark' ? 'white' : 'black'} textAlign="center">
        Nitro UI Toasts
      </Text>
      <Text layout={{ marginTop: 8, marginBottom: 20 }} color={0x666666ff} textAlign="center">
        Native overlays styled by Dorisha
      </Text>
      <ExampleButton label="Show success" action={showSuccess} />
      <ExampleButton label="Show error" action={showError} />
      <ExampleButton label="Update a persistent toast" action={showPersistent} />
      <ExampleButton label="Show bottom toast" action={showBottom} />
      <ExampleButton label="Dismiss current toast" action={() => toast.dismiss()} />
    </View>
  )
}
