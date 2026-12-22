import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Icon, IconButton, IconTile, Tabs, Tag } from '../components/ui'
import { useApp } from '../store'

const TOTAL = 42 * 60 + 10
const bars = [8, 14, 20, 12, 26, 18, 10, 22, 28, 16, 12, 24, 30, 18, 8, 14, 22, 26, 12, 18, 24, 10, 16, 28, 20, 12, 8, 18, 24, 14, 10, 20, 26, 16, 12, 22, 18, 8, 14, 20, 24, 12, 16, 10, 22, 18, 26, 14, 8, 12, 20, 16, 24, 10, 18, 14, 22, 12, 26, 18, 10, 20, 14, 24, 16, 8, 20, 12, 18, 26, 14, 10, 22, 16, 12, 18]
const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const secs = (t: string) => { const [m, s] = t.split(':').map(Number); return m * 60 + s }
const points: [string, string][] = [
  ['06:41', 'Cracks on the Eastbank crossing were logged in a 2022 inspection but rated “monitor only”.'],
  ['11:02', 'The emergency closure was triggered by a sensor alert on Sunday night, not a scheduled check.'],
  ['19:37', 'Repairs are estimated at six weeks; she would not commit to a reopening date.'],
  ['27:15', 'She confirmed two other bridges are on the same inspection cycle.'],
]
const lines: [string, string, string][] = [
  ['06:30', 'Maya', 'When did your team first see the cracks?'],
  ['06:41', 'Lena', 'They were in a 2022 inspection. At that point the rating was “monitor only”.'],
  ['06:58', 'Lena', 'We knew that span was getting tired. Nobody thought it would be this winter.'],
  ['10:48', 'Maya', 'So was Sunday a scheduled check?'],
  ['11:02', 'Lena', 'No. A sensor alert came in on Sunday night, and we closed it within the hour.'],
  ['19:20', 'Maya', 'How long will repairs take?'],
  ['19:37', 'Lena', 'We’re working with six weeks. I can’t give you a reopening date.'],
  ['27:15', 'Lena', 'Two other bridges are on the same inspection cycle, yes.'],
]
const initialQuotes: [string, string][] = [
  ['06:58', 'We knew that span was getting tired. Nobody thought it would be this winter.'],
  ['11:02', 'A sensor alert came in on Sunday night, and we closed it within the hour.'],
  ['19:37', 'We’re working with six weeks. I can’t give you a reopening date.'],
]
const claims: [string, string, 'success' | 'warning'][] = [['Cracks were logged in 2022', 'Matches the inspection memo', 'success'], ['A sensor alert triggered the closure', 'Only source so far', 'warning'], ['Repairs take six weeks', 'Matches the mayor’s office', 'success'], ['Two more bridges share the cycle', 'Only source so far', 'warning']]

export default function Interview() {
  const { toast, copyLink } = useApp()
  const [title, setTitle] = useState('Interview with Lena Park, DOT bridge engineer')
  const [editing, setEditing] = useState(false)
  const [at, setAt] = useState(14 * 60 + 6)
  const [playing, setPlaying] = useState(false)
  const [tab, setTab] = useState<'summary' | 'transcript' | 'quotes' | 'claims'>('summary')
  const [used, setUsed] = useState<string[]>([])
  const [quotes, setQuotes] = useState(initialQuotes)
  const [offer, setOffer] = useState(true)
  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setAt((s) => { if (s + 1 >= TOTAL) { setPlaying(false); return TOTAL } return s + 1 }), 1000)
    return () => clearInterval(t)
  }, [playing])
  const jump = (t: string) => setAt(secs(t))
  const Stamp = ({ t }: { t: string }) => <button type="button" className="stamp" aria-label={`Go to ${t}`} onClick={() => jump(t)}>{t}</button>
  const quote = ([t, text]: [string, string]) => (
    <figure key={t} className="quote-card"><q>{text}</q><figcaption className="row"><span className="small t3 grow">Lena Park · {t}</span>
      <Button variant="ghost" onClick={() => navigator.clipboard.writeText(`“${text}” Lena Park, DOT bridge engineer`).then(() => toast('Quote copied'), () => toast('Couldn’t copy the quote', { info: true }))}>Copy</Button>
      <Button icon={used.includes(t) ? 'check' : 'plus'} disabled={used.includes(t)} onClick={() => { setUsed([...used, t]); toast('Quote set aside for the draft', { action: { label: 'Undo', run: () => setUsed((u) => u.filter((x) => x !== t)) } }) }}>{used.includes(t) ? 'Added' : 'Add to draft'}</Button></figcaption></figure>
  )
  const line = lines.reduce((best, l, i) => (secs(l[0]) <= at ? i : best), 0)
  return (
    <>
      <div className="bar"><Icon name="mic" /><div className="crumbs"><Link to="/stories">Stories</Link><i>/</i><Link to="/stories/MET-142">Bridge closures</Link><i>/</i><span>Interview</span></div><span className="grow" /><Button icon="link" onClick={copyLink}>Share</Button></div>
      <div className="interview">
        {editing ? <form className="field" onSubmit={(e) => { e.preventDefault(); setEditing(false) }}><input autoFocus aria-label="Interview title" value={title} onChange={(e) => setTitle(e.target.value)} onBlur={() => { if (!title.trim()) setTitle('Untitled interview'); setEditing(false) }} /></form>
          : <div className="row"><h1 className="title">{title}</h1><IconButton icon="pen" size={14} className="sm" label="Rename" onClick={() => setEditing(true)} /></div>}
        <div className="toolbar" style={{ paddingTop: 12 }}><span className="chip"><Icon name="calendar" size={14} />Dec 20, 9:30 am</span><span className="chip"><Icon name="clock" size={14} />42 min</span><span className="chip"><Icon name="users" size={14} />2 people</span><span className="chip"><Icon name="lock" size={14} className="c-success" />On the record</span></div>
        <div className="audio">
          <button type="button" className="play" aria-label={playing ? 'Pause' : 'Play'} onClick={() => { if (at >= TOTAL) setAt(0); setPlaying(!playing) }}>{playing ? <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><rect x="3" y="2.5" width="2.8" height="9" rx="1" /><rect x="8.2" y="2.5" width="2.8" height="9" rx="1" /></svg> : <Icon name="play" size={14} />}</button>
          <div className="wave" role="slider" tabIndex={0} aria-label="Position" aria-valuemin={0} aria-valuemax={TOTAL} aria-valuenow={at} aria-valuetext={fmt(at)}
            onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setAt(Math.round(((e.clientX - r.left) / r.width) * TOTAL)) }}
            onKeyDown={(e) => { const d = e.key === 'ArrowRight' ? 15 : e.key === 'ArrowLeft' ? -15 : 0; if (d) { e.preventDefault(); setAt((s) => Math.min(TOTAL, Math.max(0, s + d))) } }}>
            {bars.map((h, i) => <i key={i} className={i / bars.length < at / TOTAL ? 'on' : ''} style={{ height: h }} />)}
          </div>
          <span className="mono t3">{fmt(at)} / {fmt(TOTAL)}</span>
        </div>
        <Tabs label="Interview" value={tab} onChange={setTab} tabs={[{ id: 'summary', label: 'Summary' }, { id: 'transcript', label: 'Transcript' }, { id: 'quotes', label: 'Quotes', count: quotes.length }, { id: 'claims', label: 'Claims', count: claims.length }]} />
        <div style={{ paddingTop: 20 }}>
          {tab === 'summary' && <><h2 className="heading">Key points</h2><ul className="points">{points.map(([t, text]) => <li key={t}><Stamp t={t} /><span>{text}</span></li>)}</ul><h2 className="heading" style={{ paddingBottom: 10 }}>Quote worth using</h2>{quote(initialQuotes[0])}</>}
          {tab === 'transcript' && <ul className="points">{lines.map(([t, who, text], i) => <li key={t} style={i === line ? { background: 'var(--accent-subtle)', borderRadius: 8, margin: '-6px -8px', padding: '6px 8px' } : undefined}><Stamp t={t} /><span><b className="strong">{who}</b> <span className="t2">{text}</span></span></li>)}</ul>}
          {tab === 'quotes' && quotes.map(quote)}
          {tab === 'claims' && claims.map(([c, s, tone]) => <div key={c} className="log"><span className="stack2 grow"><span>{c}</span><span className="small t3">{s}</span></span><Tag tone={tone}>{tone === 'success' ? 'Supported' : 'One source'}</Tag></div>)}
        </div>
      </div>
      {offer && <div className="offer"><IconTile icon="bot" tone="agent" size={14} /><span className="grow">Want me to pull every quote about the 2022 report?</span><Button variant="primary" onClick={() => { setOffer(false); setQuotes([['06:41', 'They were in a 2022 inspection. At that point the rating was “monitor only”.'], ...initialQuotes]); setTab('quotes'); toast('Added 1 quote about the 2022 report') }}>Yes</Button><IconButton icon="x" size={14} className="sm" label="No thanks" onClick={() => setOffer(false)} /></div>}
    </>
  )
}
