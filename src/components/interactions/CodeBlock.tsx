import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

function highlight(code: string) {
  const pattern =
    /(#.*$|--.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:SELECT|FROM|WHERE|AS|LEFT|JOIN|ON|AND|OR|IS|NOT|NULL|GROUP|BY|HAVING|COUNT|MAX|CASE|WHEN|THEN|END|IN|def|from|import|if|not|in|raise|return|for|yield|None|set)\b|\b\d+(?:\.\d+)?\b|<\/?[\w]+|\b[\w]+(?==))/gm
  const parts = code.split(pattern)
  return parts.map((part, i) => {
    if (i % 2 === 0) return part
    const type = /^(#|--)/.test(part)
      ? 'comment'
      : /^["']/.test(part)
        ? 'string'
        : /^\d/.test(part)
          ? 'number'
          : 'keyword'
    return (
      <span className={`syntax-${type}`} key={i}>
        {part}
      </span>
    )
  })
}

export default function CodeBlock({
  code,
  language = 'SQL',
}: {
  code: string
  language?: string
}) {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setStatus('Copied')
    } catch {
      setStatus('Copy unavailable. Select and copy the code below.')
    }
  }
  return (
    <div className="code-block">
      <div className="code-heading">
        <span>{language}</span>
        <button onClick={copy} aria-label={`Copy ${language} code`}>
          {status === 'Copied' ? <Check size={13} /> : <Copy size={13} />}{' '}
          {status === 'Copied' ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre tabIndex={0}>
        <code>{highlight(code)}</code>
      </pre>
      <span
        role="status"
        className={
          status.startsWith('Copy unavailable') ? 'copy-error' : 'sr-only'
        }
      >
        {status}
      </span>
    </div>
  )
}
