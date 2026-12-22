import { useState, type FormEvent, type ReactNode } from 'react'
import { Icon } from './ui'

/** The composer used on Home and in agent chat. Enter sends, Shift+Enter adds a line. */
export default function Prompt({ placeholder, onSend, tools, extra, autoFocus }: { placeholder: string; onSend: (text: string) => void; tools?: ReactNode; extra?: ReactNode; autoFocus?: boolean }) {
  const [text, setText] = useState('')
  const send = (e?: FormEvent) => { e?.preventDefault(); if (!text.trim()) return; onSend(text.trim()); setText('') }
  const button = <button type="submit" className="send" aria-label="Send" disabled={!text.trim()}><Icon name="arrow-up-right" size={14} /></button>
  return (
    <form className="prompt" onSubmit={send}>
      <div className="prompt-box">
        <textarea rows={1} aria-label={placeholder} placeholder={placeholder} autoFocus={autoFocus} value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send() } }} />
        {tools ? <div className="row" style={{ gap: 6, paddingTop: 12 }}>{tools}<span className="grow" />{extra}{button}</div> : button}
      </div>
    </form>
  )
}
