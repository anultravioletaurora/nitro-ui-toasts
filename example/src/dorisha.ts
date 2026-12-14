import { defineDorisha } from 'dorisha/config'

const dorisha = defineDorisha({
  palettes: {
    violet: {
      light: {
        background: '#ffffff',
        foreground: '#16151d',
        'muted-foreground': '#615d72',
        primary: '#6842d8',
      },
      dark: {
        background: '#1c1a27',
        foreground: '#f3f2f8',
        'muted-foreground': '#a9a5b8',
        primary: '#a897ff',
      },
    },
  },
  initial: { palette: 'violet', appearance: 'system' },
})

declare module 'dorisha/config' {
  interface Register {
    dorisha: typeof dorisha
  }
}

export default dorisha
