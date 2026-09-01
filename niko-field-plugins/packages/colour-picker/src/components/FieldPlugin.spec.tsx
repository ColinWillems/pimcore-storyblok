import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { useFieldPlugin } from '@storyblok/field-plugin/react'
import type { FieldPluginResponse } from '@storyblok/field-plugin'
import FieldPlugin from './FieldPlugin'
import { toFieldContent } from '../colour'

vi.mock('react-colorful', () => ({
  HexColorPicker: () => <div data-testid="saturation-hue" />,
}))

vi.mock('@storyblok/field-plugin/react', () => ({
  useFieldPlugin: vi.fn(),
}))

const useFieldPluginMock = vi.mocked(useFieldPlugin)

const mockPlugin = (
  content: unknown,
  options: Record<string, string> = {},
  setContent = vi.fn(),
): FieldPluginResponse<string> => ({
  type: 'loaded',
  data: {
    content: (typeof content === 'string' ? content : content ?? '') as string,
    options,
    isModalOpen: false,
    spaceId: 1,
    userId: 1,
    interfaceLang: 'en',
    storyLang: 'default',
    story: { content: {} },
    storyId: 1,
    blockUid: 'block',
    token: 'token',
    uid: 'uid',
    translatable: false,
    isAIEnabled: false,
    releases: [],
    releaseId: undefined,
  },
  actions: {
    setContent,
    setModalOpen: vi.fn(),
    requestContext: vi.fn(),
    promptAI: vi.fn(),
    requestUserContext: vi.fn(),
    selectAsset: vi.fn(),
    setPreviewDimension: vi.fn(),
  },
})

describe('FieldPlugin', () => {
  beforeEach(() => {
    useFieldPluginMock.mockReset()
  })

  test('shows the field default when content is empty without persisting it', async () => {
    const setContent = vi.fn()
    useFieldPluginMock.mockReturnValue(
      mockPlugin('', { default: '#e30613' }, setContent),
    )

    render(<FieldPlugin />)

    expect(screen.getByLabelText('Red')).toHaveValue('227')
    expect(screen.getByLabelText('Green')).toHaveValue('6')
    expect(screen.getByLabelText('Blue')).toHaveValue('19')
    await waitFor(() => {
      expect(setContent).not.toHaveBeenCalled()
    })
  })

  test('keeps an existing story colour instead of the default', async () => {
    const setContent = vi.fn()
    useFieldPluginMock.mockReturnValue(
      mockPlugin('#00ff00', { default: '#e30613' }, setContent),
    )

    render(<FieldPlugin />)

    expect(screen.getByLabelText('Red')).toHaveValue('0')
    expect(screen.getByLabelText('Green')).toHaveValue('255')
    expect(screen.getByLabelText('Blue')).toHaveValue('0')
    await waitFor(() => {
      expect(setContent).not.toHaveBeenCalled()
    })
  })

  test('reads a previously stored object-shaped colour', async () => {
    const setContent = vi.fn()
    useFieldPluginMock.mockReturnValue(
      mockPlugin(
        { plugin: 'niko-colour-picker', color: '#00ff00' },
        { default: '#e30613' },
        setContent,
      ),
    )

    render(<FieldPlugin />)

    expect(screen.getByLabelText('Red')).toHaveValue('0')
    expect(screen.getByLabelText('Green')).toHaveValue('255')
    expect(screen.getByLabelText('Blue')).toHaveValue('0')
    await waitFor(() => {
      expect(setContent).not.toHaveBeenCalled()
    })
  })

  test('persists a color object when the picker changes', () => {
    const setContent = vi.fn()
    useFieldPluginMock.mockReturnValue(mockPlugin('#000000', {}, setContent))

    render(<FieldPlugin />)

    fireEvent.change(screen.getByLabelText('Red'), {
      target: { value: '255' },
    })

    expect(setContent).toHaveBeenLastCalledWith(toFieldContent('#ff0000'))
  })

  test('keeps the chosen colour when Storyblok content is still empty', () => {
    const setContent = vi.fn()
    useFieldPluginMock.mockReturnValue(
      mockPlugin('', { default: '#e30613' }, setContent),
    )

    const { rerender } = render(<FieldPlugin />)

    fireEvent.change(screen.getByLabelText('Red'), {
      target: { value: '0' },
    })

    useFieldPluginMock.mockReturnValue(
      mockPlugin('', { default: '#e30613' }, setContent),
    )
    rerender(<FieldPlugin />)

    expect(screen.getByLabelText('Red')).toHaveValue('0')
    expect(screen.getByLabelText('Green')).toHaveValue('6')
    expect(screen.getByLabelText('Blue')).toHaveValue('19')
    expect(setContent).toHaveBeenLastCalledWith(toFieldContent('#000613'))
    expect(setContent).not.toHaveBeenCalledWith(toFieldContent('#e30613'))
  })

  test('does not reapply the default after the editor changes the colour', () => {
    const setContent = vi.fn()
    useFieldPluginMock.mockReturnValue(
      mockPlugin('#e30613', { default: '#e30613' }, setContent),
    )

    const { rerender } = render(<FieldPlugin />)

    fireEvent.change(screen.getByLabelText('Blue'), {
      target: { value: '255' },
    })

    useFieldPluginMock.mockReturnValue(
      mockPlugin('#e30613', { default: '#e30613' }, setContent),
    )
    rerender(<FieldPlugin />)

    expect(screen.getByLabelText('Red')).toHaveValue('227')
    expect(screen.getByLabelText('Green')).toHaveValue('6')
    expect(screen.getByLabelText('Blue')).toHaveValue('255')
    expect(setContent).toHaveBeenLastCalledWith(toFieldContent('#e306ff'))
  })
})
