import { useMemo } from 'react'
import { Text, TapGestureRecognizer, View, useColorScheme } from 'nitro-ui-renderer'
import { toast } from 'nitro-ui-toasts'
import { configureExampleToasts, type ShadowDemo } from './toasts'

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
  const showShadow =
    (shadow: ShadowDemo, title: string, message = 'Dark cards need a stronger shadow.') => () => {
      configureExampleToasts(shadow)
      toast.show({ preset: 'info', title, message })
    }
  const showColours = () => {
    configureExampleToasts()
    toast.show({ preset: 'success', title: "Hex: '#22c55e'" })
    setTimeout(() => toast.show({ preset: 'error', title: "CSS: 'rgb(240, 83, 63)'" }), 1600)
    setTimeout(() => toast.show({ preset: 'info', title: 'Theme: themes.dark.primary' }), 3200)
  }

  return (
    <View
      layout={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}
      style={{ background: colorScheme === 'dark' ? '#2b2838' : '#f2f1f6' }}
    >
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
      <ExampleButton label="Default shadow" action={showShadow('default', 'Default shadow')} />
      <ExampleButton label="Stronger shadow" action={showShadow('stronger', 'shadowOpacity: 0.5')} />
      <ExampleButton
        label="Softer shadow"
        action={showShadow('softer', 'shadowOpacity: 0.5, shadowRadius: 32')}
      />
      <ExampleButton label="Colour formats" action={showColours} />
      <ExampleButton label="Glass" action={showShadow('glass', 'glass: true', 'Liquid Glass on iOS 26 and later.')} />
      <ExampleButton
        label="Platform native"
        action={showShadow('native', 'Saved to your library', 'Liquid Glass on iOS, a snackbar on Android.')}
      />
    </View>
  )
}
