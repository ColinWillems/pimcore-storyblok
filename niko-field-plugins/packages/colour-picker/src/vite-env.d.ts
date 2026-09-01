/// <reference types="vite/client" />

interface EyeDropper {
  open: () => Promise<{ sRGBHex: string }>
}

interface EyeDropperConstructor {
  new (): EyeDropper
}

interface Window {
  EyeDropper?: EyeDropperConstructor
}
