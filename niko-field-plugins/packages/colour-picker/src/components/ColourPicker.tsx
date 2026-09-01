import { HexColorPicker } from 'react-colorful'
import {
  ChangeEvent,
  FormEvent,
  FunctionComponent,
  useEffect,
  useId,
  useState,
} from 'react'
import {
  ColourFormat,
  hexToRgb,
  hslToRgb,
  nextColourFormat,
  normalizeHex,
  parseHue,
  parsePercent,
  parseRgbChannel,
  rgbToHex,
  rgbToHsl,
} from '../colour'
import './ColourPicker.css'

type ColourPickerProps = {
  hex: string
  onChange: (hex: string) => void
}

type Draft = {
  hex: string
  r: string
  g: string
  b: string
  h: string
  s: string
  l: string
}

const isEyeDropperSupported = () =>
  typeof window !== 'undefined' && typeof window.EyeDropper === 'function'

const draftFromHex = (hex: string): Draft => {
  const rgb = hexToRgb(hex)
  const hsl = rgbToHsl(rgb)

  return {
    hex,
    r: String(rgb.r),
    g: String(rgb.g),
    b: String(rgb.b),
    h: String(hsl.h),
    s: String(hsl.s),
    l: String(hsl.l),
  }
}

const ColourPicker: FunctionComponent<ColourPickerProps> = ({
  hex,
  onChange,
}) => {
  const id = useId()
  const [format, setFormat] = useState<ColourFormat>('rgb')
  const [draft, setDraft] = useState<Draft>(() => draftFromHex(hex))
  const [supportsEyeDropper] = useState(isEyeDropperSupported)

  useEffect(() => {
    setDraft(draftFromHex(hex))
  }, [hex])

  const commitHex = (nextHex: string) => {
    const normalized = normalizeHex(nextHex)
    if (!normalized || normalized === hex) {
      return
    }

    onChange(normalized)
  }

  const handleRgbChange =
    (channel: 'r' | 'g' | 'b') => (event: ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value
      setDraft((current) => ({ ...current, [channel]: value }))

      const parsed = parseRgbChannel(value)
      if (parsed === undefined) {
        return
      }

      const rgb = hexToRgb(hex)
      commitHex(rgbToHex({ ...rgb, [channel]: parsed }))
    }

  const handleHslChange =
    (channel: 'h' | 's' | 'l') => (event: ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value
      setDraft((current) => ({ ...current, [channel]: value }))

      const parsed = channel === 'h' ? parseHue(value) : parsePercent(value)
      if (parsed === undefined) {
        return
      }

      const hsl = rgbToHsl(hexToRgb(hex))
      commitHex(rgbToHex(hslToRgb({ ...hsl, [channel]: parsed })))
    }

  const handleHexChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setDraft((current) => ({ ...current, hex: value }))
    commitHex(value)
  }

  const handleEyedropper = async () => {
    if (!window.EyeDropper) {
      return
    }

    try {
      const result = await new window.EyeDropper().open()
      commitHex(result.sRGBHex)
    } catch {
      // The user cancelled the eyedropper.
    }
  }

  const formatLabel =
    format === 'rgb' ? 'RGB' : format === 'hex' ? 'HEX' : 'HSL'

  return (
    <form
      className="colour-picker"
      onSubmit={(event: FormEvent<HTMLFormElement>) => event.preventDefault()}
    >
      <fieldset className="colour-picker__form">
        <legend>Colour</legend>
        <div className="colour-picker__layout">
          <HexColorPicker
            color={hex}
            onChange={commitHex}
          />
          <div className="colour-picker__toolbar">
            {supportsEyeDropper && (
              <button
                type="button"
                className="colour-picker__eyedropper"
                aria-label="Pick colour from screen"
                onClick={handleEyedropper}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M20.71 5.63c.39.39.39 1.02 0 1.41l-1.83 1.83 2.12 2.12c.39.39.39 1.02 0 1.41l-1.41 1.41c-.39.39-1.02.39-1.41 0l-.71-.71-7.37 7.37c-.2.2-.45.29-.71.29H5.5c-.28 0-.5-.22-.5-.5v-3.88c0-.27.11-.52.29-.71l7.37-7.37-.71-.71c-.39-.39-.39-1.02 0-1.41l1.41-1.41c.39-.39 1.02-.39 1.41 0l2.12 2.12 1.83-1.83c.39-.39 1.02-.39 1.41 0zM8.12 17H10l6.09-6.09-1.91-1.91L8.12 15.09z"
                  />
                </svg>
              </button>
            )}
            <div
              className="colour-picker__swatch"
              style={{ backgroundColor: hex }}
              aria-hidden="true"
            />
          </div>
          <div
            className={
              format === 'hex'
                ? 'colour-picker__inputs colour-picker__inputs--hex'
                : 'colour-picker__inputs'
            }
          >
            {format === 'rgb' && (
              <>
                <div className="colour-picker__field">
                  <input
                    id={`${id}-r`}
                    name="r"
                    value={draft.r}
                    inputMode="numeric"
                    autoComplete="off"
                    spellCheck={false}
                    enterKeyHint="done"
                    aria-label="Red"
                    onChange={handleRgbChange('r')}
                  />
                  <label htmlFor={`${id}-r`}>R</label>
                </div>
                <div className="colour-picker__field">
                  <input
                    id={`${id}-g`}
                    name="g"
                    value={draft.g}
                    inputMode="numeric"
                    autoComplete="off"
                    spellCheck={false}
                    enterKeyHint="done"
                    aria-label="Green"
                    onChange={handleRgbChange('g')}
                  />
                  <label htmlFor={`${id}-g`}>G</label>
                </div>
                <div className="colour-picker__field">
                  <input
                    id={`${id}-b`}
                    name="b"
                    value={draft.b}
                    inputMode="numeric"
                    autoComplete="off"
                    spellCheck={false}
                    enterKeyHint="done"
                    aria-label="Blue"
                    onChange={handleRgbChange('b')}
                  />
                  <label htmlFor={`${id}-b`}>B</label>
                </div>
              </>
            )}
            {format === 'hex' && (
              <div className="colour-picker__field">
                <input
                  id={`${id}-hex`}
                  name="hex"
                  value={draft.hex}
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="done"
                  aria-label="Hex"
                  onChange={handleHexChange}
                />
                <label htmlFor={`${id}-hex`}>HEX</label>
              </div>
            )}
            {format === 'hsl' && (
              <>
                <div className="colour-picker__field">
                  <input
                    id={`${id}-h`}
                    name="h"
                    value={draft.h}
                    inputMode="numeric"
                    autoComplete="off"
                    spellCheck={false}
                    enterKeyHint="done"
                    aria-label="Hue degrees"
                    onChange={handleHslChange('h')}
                  />
                  <label htmlFor={`${id}-h`}>H</label>
                </div>
                <div className="colour-picker__field">
                  <input
                    id={`${id}-s`}
                    name="s"
                    value={draft.s}
                    inputMode="numeric"
                    autoComplete="off"
                    spellCheck={false}
                    enterKeyHint="done"
                    aria-label="Saturation percent"
                    onChange={handleHslChange('s')}
                  />
                  <label htmlFor={`${id}-s`}>S</label>
                </div>
                <div className="colour-picker__field">
                  <input
                    id={`${id}-l`}
                    name="l"
                    value={draft.l}
                    inputMode="numeric"
                    autoComplete="off"
                    spellCheck={false}
                    enterKeyHint="done"
                    aria-label="Lightness percent"
                    onChange={handleHslChange('l')}
                  />
                  <label htmlFor={`${id}-l`}>L</label>
                </div>
              </>
            )}
            <button
              type="button"
              className="colour-picker__format"
              aria-label={`Switch colour format, currently ${formatLabel}`}
              onClick={() => setFormat(nextColourFormat)}
            >
              <svg
                width="12"
                height="14"
                viewBox="0 0 12 14"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M6 0 11 5H1zM6 14 1 9h10z"
                />
              </svg>
            </button>
          </div>
        </div>
      </fieldset>
    </form>
  )
}

export default ColourPicker
