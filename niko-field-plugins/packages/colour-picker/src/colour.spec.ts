import { describe, expect, test } from 'vitest'
import {
  DEFAULT_HEX,
  extractHex,
  hexToRgb,
  hslToRgb,
  nextColourFormat,
  normalizeHex,
  parseHue,
  parsePercent,
  parseRgbChannel,
  PLUGIN_NAME,
  resolveColour,
  rgbToHex,
  rgbToHsl,
  toFieldContent,
} from './colour'

describe('normalizeHex', () => {
  test('normalizes 3-digit and 6-digit hex values', () => {
    expect(normalizeHex('#fff')).toBe('#ffffff')
    expect(normalizeHex('abc')).toBe('#aabbcc')
    expect(normalizeHex('#AABBCC')).toBe('#aabbcc')
  })

  test('rejects invalid values', () => {
    expect(normalizeHex('')).toBeUndefined()
    expect(normalizeHex('not-a-colour')).toBeUndefined()
    expect(normalizeHex(0)).toBeUndefined()
    expect(normalizeHex(null)).toBeUndefined()
  })
})

describe('toFieldContent', () => {
  test('stores the hex on color for the website resolver', () => {
    expect(toFieldContent('#E30613')).toEqual({
      plugin: PLUGIN_NAME,
      color: '#e30613',
    })
  })
})

describe('extractHex', () => {
  test('reads hex from strings and common object shapes', () => {
    expect(extractHex('#00ff00')).toBe('#00ff00')
    expect(extractHex({ hex: '#E30613' })).toBe('#e30613')
    expect(extractHex({ color: 'abc' })).toBe('#aabbcc')
    expect(extractHex({ value: '#fff' })).toBe('#ffffff')
    expect(extractHex({ plugin: 'niko-colour-picker' })).toBeUndefined()
  })
})

describe('resolveColour', () => {
  test('prefers existing content over the field default', () => {
    expect(resolveColour('#0f0', '#e30613')).toBe('#00ff00')
  })

  test('applies the field default when content is empty', () => {
    expect(resolveColour('', '#e30613')).toBe('#e30613')
    expect(resolveColour(undefined, '#E30613')).toBe('#e30613')
  })

  test('falls back to black when both content and default are invalid', () => {
    expect(resolveColour('', 'nope')).toBe(DEFAULT_HEX)
  })
})

describe('colour conversions', () => {
  test('converts hex, rgb, and hsl', () => {
    expect(hexToRgb('#ff0000')).toEqual({ r: 255, g: 0, b: 0 })
    expect(rgbToHex({ r: 255, g: 0, b: 0 })).toBe('#ff0000')
    expect(rgbToHsl({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, l: 50 })
    expect(hslToRgb({ h: 0, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 0 })
  })
})

describe('input parsers', () => {
  test('accepts in-range channel values', () => {
    expect(parseRgbChannel('0')).toBe(0)
    expect(parseRgbChannel('255')).toBe(255)
    expect(parseRgbChannel('256')).toBeUndefined()
    expect(parseHue('360')).toBe(360)
    expect(parseHue('361')).toBeUndefined()
    expect(parsePercent('100')).toBe(100)
    expect(parsePercent('101')).toBeUndefined()
  })
})

describe('nextColourFormat', () => {
  test('cycles rgb, hex, and hsl', () => {
    expect(nextColourFormat('rgb')).toBe('hex')
    expect(nextColourFormat('hex')).toBe('hsl')
    expect(nextColourFormat('hsl')).toBe('rgb')
  })
})
