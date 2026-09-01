import { FunctionComponent, useEffect, useRef, useState } from 'react'
import { useFieldPlugin } from '@storyblok/field-plugin/react'
import ColourPicker from './ColourPicker'
import {
  ColourContent,
  extractHex,
  resolveColour,
  toFieldContent,
} from '../colour'

const FieldPlugin: FunctionComponent = () => {
  const { type, data, actions } = useFieldPlugin<ColourContent | ''>({
    validateContent: (content: unknown) => {
      const hex = extractHex(content)
      if (hex) {
        return { content: toFieldContent(hex) }
      }

      // Storyblok initialises plugin fields as "". Do not mark that as an
      // error or the Visual Editor keeps the empty value and ignores updates.
      return { content: '' }
    },
  })

  const [hex, setHex] = useState<string>()
  const editedRef = useRef(false)

  useEffect(() => {
    if (type !== 'loaded' || editedRef.current) {
      return
    }

    const fromStory = extractHex(data.content)
    if (fromStory) {
      setHex(fromStory)
      return
    }

    setHex(resolveColour(data.content, data.options.default))
  }, [type, data, actions])

  if (type !== 'loaded') {
    return null
  }

  const handleChange = (nextHex: string) => {
    editedRef.current = true
    setHex(nextHex)
    void actions.setContent(toFieldContent(nextHex))
  }

  return (
    <ColourPicker
      hex={hex ?? resolveColour(data.content, data.options.default)}
      onChange={handleChange}
    />
  )
}

export default FieldPlugin
