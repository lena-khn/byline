import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Prompt from '../components/Prompt'
import { Icon, IconButton, IconTile, Menu, type Tone } from '../components/ui'
import { useApp } from '../store'

const words = ['Nothing is', 'One thing is', 'Two things are', 'Three things are', 'Four things are', 'Five things are']

export default function Home() {
  const { inbox, approved, notConnected, stories } = useApp()
  const navigate = useNavigate()
  const [scope, setScope] = useState('Bridge closures')
  const [where, setWhere] = useState('Web + archive')
  const waiting = (id: string) => inbox.some((i) => i.id === id && i.state === 'waiting')
  const rows: { show: boolean; to: string; icon: string; tone: Tone; title: string; hint: string; tag: string; dark?: boolean }[] = [
    { show: !approved && waiting('waiting-1'), to: '/stories/MET-142', icon: 'approval', tone: 'warning', title: 'Fact-checker wants to publish 3 verified claims', hint: 'Bridge closures · 2 min ago', tag: 'Review', dark: true },
    { show: waiting('waiting-3'), to: '/interview', icon: 'mic', tone: 'agent', title: 'Transcript ready: interview with Dr. Ana Ruiz', hint: 'Climate desk · 14 min ago', tag: 'Interview' },
    { show: waiting('waiting-4'), to: '/monitors', icon: 'radar', tone: 'accent', title: 'Port authority changed its filing', hint: 'Monitor · 31 min ago', tag: 'Monitor' },
    { show: true, to: '/stories/MET-139', icon: 'clock', tone: 'danger', title: 'Draft due at 4:00 pm: council budget vote', hint: 'Metro · assigned to you', tag: 'Deadline' },
    { show: true, to: '/vault?source=quill', icon: 'lock', tone: 'success', title: 'New encrypted tip in the source vault', hint: 'Vault · 1 h ago', tag: 'Vault' },
  ]
  const shown = rows.filter((r) => r.show)
  const ask = (q: string) => navigate('/agents/fact-checker', { state: { ask: q } })
  return (
    <div className="home">
      <h1 className="title">Good morning, Maya</h1>
      <p>{words[shown.length]} waiting on you. The rest is handled.</p>
      <Prompt placeholder="Ask about a story, paste a link, or start a draft" onSend={(q) => (/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(q) ? navigate('/monitors', { state: { url: q } }) : ask(q))} tools={<>
        <IconButton icon="plus" size={14} label="Attach a file" className="outlined" style={{ width: 28, height: 28 }} onClick={() => notConnected('File upload')} />
        <Menu className="chip" label="Story" items={['Bridge closures', ...stories.filter((s) => s.who === 'MK' && s.status === 'Draft').map((s) => s.title), 'No story'].map((o) => ({ label: o, checked: o === scope, onSelect: () => setScope(o) }))}><Icon name="story" size={14} /><span className="trunc" style={{ maxWidth: 140 }}>{scope}</span><Icon name="chevron-down" size={12} /></Menu>
        <Menu className="chip hide-sm" label="Where to look" items={['Web + archive', 'Archive only', 'Web only'].map((o) => ({ label: o, checked: o === where, onSelect: () => setWhere(o) }))}><Icon name="globe" size={14} />{where}<Icon name="chevron-down" size={12} /></Menu>
      </>} extra={<IconButton icon="mic" label="Dictate" onClick={() => notConnected('Voice input')} />} />
      <div className="suggest">
        <button type="button" className="chip" onClick={() => navigate('/agents/morning-brief')}><Icon name="list" size={14} />Brief me on overnight wires</button>
        <button type="button" className="chip" onClick={() => ask('Check the claims in my draft')}><Icon name="check" size={14} className="c-accent" />Check claims in my draft</button>
        <button type="button" className="chip" onClick={() => navigate('/vault?q=port')}><Icon name="users" size={14} />Find sources on the port strike</button>
      </div>
      <div className="wait-list">
        {shown.map((r) => (
          <Link key={r.title} to={r.to} className="wait"><IconTile icon={r.icon} tone={r.tone} /><span className="stack2 grow"><span className="strong">{r.title}</span><span className="small t3">{r.hint}</span></span><span className={`pill-tag${r.dark ? ' dark' : ''}`}>{r.tag}</span></Link>
        ))}
      </div>
    </div>
  )
}
