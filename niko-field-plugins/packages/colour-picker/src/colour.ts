export const DEFAULT_HEX = '#000000'
export const PLUGIN_NAME = 'niko-colour-picker'

export type ColourContent = {
  plugin: typeof PLUGIN_NAME
  color: string
}

export type Rgb = {
  r: number
  g: number
  b: number
}

export type Hsl = {
  h: number
  s: number
  l: number
}

export type ColourFormat = 'rgb' | 'hex' | 'hsl'

export const COLOUR_FORMATS: ColourFormat[] = ['rgb', 'hex', 'hsl']

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function normalizeHex(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined
  }

  const match = value.trim().match(HEX_PATTERN)
  if (!match) {
    return undefined
  }

  const hex = match[1].toLowerCase()
  if (hex.length === 3) {
    return `#${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`
  }

  return `#${hex}`
}

export function extractHex(value: unknown): string | undefined {
  const direct = normalizeHex(value)
  if (direct) {
    return direct
  }

  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return (
      normalizeHex(record.hex) ??
      normalizeHex(record.color) ??
      normalizeHex(record.value)
    )
  }

  return undefined
}

export function resolveColour(
  content: unknown,
  defaultOption?: unknown,
): string {
  return extractHex(content) ?? extractHex(defaultOption) ?? DEFAULT_HEX
}

export function toFieldContent(hex: string): ColourContent {
  return {
    plugin: PLUGIN_NAME,
    color: normalizeHex(hex) ?? DEFAULT_HEX,
  }
}

export function hexToRgb(hex: string): Rgb {
  const normalized = normalizeHex(hex)
  if (!normalized) {
    return { r: 0, g: 0, b: 0 }
  }

  const value = Number.parseInt(normalized.slice(1), 16)
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  }
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const toChannel = (channel: number) =>
    clamp(Math.round(channel), 0, 255).toString(16).padStart(2, '0')

  return `#${toChannel(r)}${toChannel(g)}${toChannel(b)}`
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const red = r / 255
  const green = g / 255
  const blue = b / 255
  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const lightness = (max + min) / 2

  if (max === min) {
    return { h: 0, s: 0, l: Math.round(lightness * 100) }
  }

  const delta = max - min
  const saturation =
    lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min)

  let hue = 0
  switch (max) {
    case red:
      hue = (green - blue) / delta + (green < blue ? 6 : 0)
      break
    case green:
      hue = (blue - red) / delta + 2
      break
    default:
      hue = (red - green) / delta + 4
  }

  return {
    h: Math.round(hue * 60),
    s: Math.round(saturation * 100),
    l: Math.round(lightness * 100),
  }
}

export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const hue = ((h % 360) + 360) % 360
  const saturation = clamp(s, 0, 100) / 100
  const lightness = clamp(l, 0, 100) / 100

  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation
  const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1))
  const match = lightness - chroma / 2

  let red = 0
  let green = 0
  let blue = 0

  if (hue < 60) {
    red = chroma
    green = x
  } else if (hue < 120) {
    red = x
    green = chroma
  } else if (hue < 180) {
    green = chroma
    blue = x
  } else if (hue < 240) {
    green = x
    blue = chroma
  } else if (hue < 300) {
    red = x
    blue = chroma
  } else {
    red = chroma
    blue = x
  }

  return {
    r: Math.round((red + match) * 255),
    g: Math.round((green + match) * 255),
    b: Math.round((blue + match) * 255),
  }
}

export function nextColourFormat(format: ColourFormat): ColourFormat {
  const index = COLOUR_FORMATS.indexOf(format)
  return COLOUR_FORMATS[(index + 1) % COLOUR_FORMATS.length]
}

export function parseRgbChannel(value: string): number | undefined {
  if (!/^\d{1,3}$/.test(value)) {
    return undefined
  }

  const channel = Number.parseInt(value, 10)
  if (channel > 255) {
    return undefined
  }

  return channel
}

export function parseHue(value: string): number | undefined {
  if (!/^\d{1,3}$/.test(value)) {
    return undefined
  }

  const hue = Number.parseInt(value, 10)
  if (hue > 360) {
    return undefined
  }

  return hue
}

export function parsePercent(value: string): number | undefined {
  if (!/^\d{1,3}$/.test(value)) {
    return undefined
  }

  const percent = Number.parseInt(value, 10)
  if (percent > 100) {
    return undefined
  }

  return percent
}
