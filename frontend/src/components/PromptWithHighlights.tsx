/** Renders prompt text with {{variable}} placeholders highlighted */
export default function PromptWithHighlights({ text }: { text: string }) {
  const parts: Array<{ type: 'text' | 'var'; value: string }> = []
  let remaining = text
  const re = /\{\{\s*(\w+)\s*\}\}/g
  let m: RegExpExecArray | null
  let lastIndex = 0
  while ((m = re.exec(text)) !== null) {
    if (m.index > lastIndex) {
      parts.push({ type: 'text', value: text.slice(lastIndex, m.index) })
    }
    parts.push({ type: 'var', value: m[0] })
    lastIndex = re.lastIndex
  }
  if (lastIndex < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIndex) })
  }
  if (parts.length === 0 && text) {
    parts.push({ type: 'text', value: text })
  }

  return (
    <span className="whitespace-pre-wrap break-words">
      {parts.map((p, i) =>
        p.type === 'var' ? (
          <span key={i} className="bg-primary-100 text-primary-800 px-1 rounded font-mono text-sm">
            {p.value}
          </span>
        ) : (
          <span key={i}>{p.value}</span>
        )
      )}
    </span>
  )
}
