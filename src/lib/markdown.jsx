import { Fragment } from 'react'
import { Link } from 'react-router-dom'

// Tiny, safe markdown renderer for assistant replies: paragraphs, "- " bullets, **bold** and [links](/path).
// No HTML is injected — everything becomes React elements.
const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g

function inline(text, onNavigate) {
  return text.split(INLINE).map((part, i) => {
    const bold = part.match(/^\*\*(.+)\*\*$/)
    if (bold) return <strong key={i} className="font-semibold text-ink-50">{bold[1]}</strong>
    const link = part.match(/^\[(.+)\]\((.+)\)$/)
    if (link) {
      const [, label, href] = link
      const cls = 'font-medium text-brand-300 underline decoration-brand-400/40 underline-offset-2 hover:text-brand-200'
      return href.startsWith('/') ? (
        <Link key={i} to={href} onClick={onNavigate} className={cls}>{label}</Link>
      ) : (
        <a key={i} href={href} target="_blank" rel="noreferrer" className={cls}>{label}</a>
      )
    }
    return <Fragment key={i}>{part}</Fragment>
  })
}

export function Markdown({ text, onNavigate }) {
  const blocks = text.split(/\n{2,}/)
  return (
    <div className="space-y-2">
      {blocks.map((block, i) => {
        const lines = block.split('\n').filter(Boolean)
        const isList = lines.every((l) => /^\s*([-*]|\d+\.)\s+/.test(l))
        return isList ? (
          <ul key={i} className="list-disc space-y-1 pl-5">
            {lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*([-*]|\d+\.)\s+/, ''), onNavigate)}</li>)}
          </ul>
        ) : (
          <p key={i}>{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l, onNavigate)}</Fragment>)}</p>
        )
      })}
    </div>
  )
}
