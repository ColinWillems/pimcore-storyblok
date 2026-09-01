import { FunctionComponent, useEffect, useState } from 'react'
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

  const [hex, setHex] = useState<string>()

  useEffect(() => {
    if (type !== 'loaded' || hex !== undefined) {
      return
    }

    const initial = resolveColour(data.content, data.options.default)
    setHex(initial)

    if (shouldApplyDefault(data.content)) {
      void actions.setContent(initial)
    }
  }, [type, hex, data, actions])

  if (type !== 'loaded') {
    return null
  }

  const handleChange = (nextHex: string) => {
    setHex(nextHex)
    void actions.setContent(nextHex)
  }

  return (
    <ColourPicker
      hex={hex ?? resolveColour(data.content, data.options.default)}
      onChange={handleChange}
    />
  )
}

export default FieldPlugin
