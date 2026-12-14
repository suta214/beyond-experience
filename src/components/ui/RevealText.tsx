import type { ElementType, HTMLAttributes } from 'react'

interface Props extends HTMLAttributes<HTMLElement> {
  text: string
  as?: ElementType
  'data-reveal'?: boolean
}

/** Renders multi-line text as masked lines for the reveal animation (see useReveal). */
export function RevealText({ text, as: Tag = 'span', className = '', ...rest }: Props) {
  const parts = text.split('\n')
  return (
    <Tag className={className} {...rest}>
      {parts.map((line, i) => (
        <span key={i} className="reveal-line">
          <span>{line}</span>
          {i < parts.length - 1 && <span className="sr-only"> </span>}
        </span>
      ))}
    </Tag>
  )
}
