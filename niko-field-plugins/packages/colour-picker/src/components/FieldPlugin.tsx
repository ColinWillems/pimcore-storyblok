import { FunctionComponent, useEffect } from 'react'
import { useFieldPlugin } from '@storyblok/field-plugin/react'
import ColourPicker from './ColourPicker'
import {
  normalizeHex,
  resolveColour,
  shouldApplyDefault,
} from '../colour'

const FieldPlugin: FunctionComponent = () => {
  const { type, data, actions } = useFieldPlugin({
    validateContent: (content: unknown) => {
      const hex = normalizeHex(content)
      if (hex) {
        return { content: hex }
      }

      return {
        content: typeof content === 'string' ? content : '',
        error: `content is expected to be a hex colour (actual value: ${JSON.stringify(content)})`,
      }
    },
  })

  const content = type === 'loaded' ? data.content : undefined
  const defaultOption = type === 'loaded' ? data.options.default : undefined
  const setContent = type === 'loaded' ? actions.setContent : undefined

  useEffect(() => {
    if (!setContent || !shouldApplyDefault(content)) {
      return
    }

    setContent(resolveColour(content, defaultOption))
  }, [content, defaultOption, setContent])

  if (type !== 'loaded') {
    return null
  }

  const hex = resolveColour(data.content, data.options.default)

  return (
    <ColourPicker
      hex={hex}
      onChange={actions.setContent}
    />
  )
}

export default FieldPlugin
