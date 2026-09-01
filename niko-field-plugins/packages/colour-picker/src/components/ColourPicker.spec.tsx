import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import ColourPicker from './ColourPicker'

vi.mock('react-colorful', () => ({
  HexColorPicker: () => <div data-testid="saturation-hue" />,
}))

describe('ColourPicker', () => {
  test('updates the hex value from RGB inputs', () => {
    const onChange = vi.fn()

    render(
      <ColourPicker
        hex="#000000"
        onChange={onChange}
      />,
    )

    fireEvent.change(screen.getByLabelText('Red'), {
      target: { value: '255' },
    })

    expect(onChange).toHaveBeenLastCalledWith('#ff0000')
  })

  test('cycles input formats without changing the stored hex', () => {
    const onChange = vi.fn()

    render(
      <ColourPicker
        hex="#ff0000"
        onChange={onChange}
      />,
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Switch colour format, currently RGB',
      }),
    )
    expect(screen.getByLabelText('Hex')).toHaveValue('#ff0000')

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Switch colour format, currently HEX',
      }),
    )
    expect(screen.getByLabelText('Hue degrees')).toHaveValue('0')
    expect(screen.getByLabelText('Saturation percent')).toHaveValue('100')
    expect(screen.getByLabelText('Lightness percent')).toHaveValue('50')
    expect(onChange).not.toHaveBeenCalled()
  })
})
