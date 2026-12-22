import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button, Dialog, Empty, Field, Icon, IconButton, Menu, SearchField, Tag } from '../components/ui'
import type { Source } from '../data'
import { uid, useApp } from '../store'

const Face = ({ s, size }: { s: Source; size: number }) => (s.img ? <img src={s.img} alt="" className="src-img" width={size} height={size} /> : <span className="src-img" style={{ width: size, height: size, background: s.color, fontSize: size * 0.4 }}>{s.name[0]}</span>)

function AddSource({ onClose, onAdd }: { onClose: () => void; onAdd: (s: Source) => void }) {
  const { sources } = useApp()
  const [name, setName] = useState('')
  const [beat, setBeat] = useState('')
  const [signal, setSignal] = useState('')
  const taken = sources.some((s) => s.name.toLowerCase() === name.trim().toLowerCase())
  const submit = (e: FormEvent) => { e.preventDefault(); if (!taken) onAdd({ id: uid('src'), name: name.trim(), beat: beat.trim() || 'No beat yet', trust: 'New', tone: 'accent', color: 'var(--agent)', since: 'today', stories: 0, signal: signal.trim() || 'Not added', meet: 'Not agreed yet', best: 'Not agreed yet', by: 'Not verified', last: 'Today', notes: '', linked: [] }) }
  return <Dialog title="Add a source" onClose={onClose}><form className="col" style={{ gap: 14 }} onSubmit={submit}><Field label="Codename" autoFocus required value={name} onChange={(e) => setName(e.target.value)} placeholder="Never their real name" />{taken && <p className="small c-danger" role="alert">That codename is already in use.</p>}<Field label="Beat" value={beat} onChange={(e) => setBeat(e.target.value)} placeholder="Port & shipping" /><Field label="Signal number" value={signal} onChange={(e) => setSignal(e.target.value)} placeholder="Optional" /><p className="small t3 row"><Icon name="alert" size={14} />Encryption needs a backend. Don’t enter real contacts in this build.</p><div className="dialog-foot"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit" disabled={!name.trim() || taken}>Add source</Button></div></form></Dialog>
}

export default function Vault() {
  const { sources, setSources, stories, toast } = useApp()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const [shown, setShown] = useState(false)
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(false)
  const list = sources.filter((s) => `${s.name} ${s.beat}`.toLowerCase().includes(q.trim().toLowerCase()))
  const s = sources.find((x) => x.id === params.get('source')) ?? list[0]
  const id = s?.id
  useEffect(() => { setShown(false); setEditing(false) }, [id])
  const masked = (n: string) => (/^\(?\d/.test(n) ? `•••• ••• ${n.slice(-4)}` : n)
  const patch = (p: Partial<Source>) => setSources((all) => all.map((x) => (x.id === id ? { ...x, ...p } : x)))
  return (
    <div className="split">
      <section className="pane vault-list">
        <div className="bar"><Icon name="lock" /><h1 className="strong grow" style={{ fontSize: 14 }}>Source vault</h1><Button variant="primary" icon="plus" onClick={() => setAdding(true)}>Add source</Button></div>
        <p className="banner-ok small strong"><Icon name="shield" size={14} />End-to-end encrypted. Byline can’t read this.</p>
        <div style={{ padding: '0 12px 10px' }}><SearchField quiet value={q} onChange={setQ} placeholder="Search by codename or beat" /></div>
        <div className="mon-items">{list.map((x) => <button key={x.id} type="button" className="mon" aria-pressed={x.id === id} onClick={() => setParams({ source: x.id }, { replace: true })}><Face s={x} size={30} /><span className="stack2 grow"><span className="strong">{x.name}</span><span className="small t3">{x.beat}</span></span><Tag small tone={x.tone}>{x.trust}</Tag></button>)}{!list.length && <Empty title="No sources match">Try another codename or beat.</Empty>}</div>
      </section>
      <section className="pane grow">{s && <>
        <div className="bar"><h2 className="strong" style={{ fontSize: 14 }}>{s.name}</h2><Tag>Codename</Tag><span className="grow" /><span className="chip hide-sm"><Icon name="eye" size={14} />Only you and Jun</span><Menu className="icon-btn" label="More" align="end" items={[...(['High trust', 'Medium', 'New'] as const).filter((t) => t !== s.trust).map((t) => ({ label: `Set trust to ${t.toLowerCase()}`, icon: 'shield', onSelect: () => patch({ trust: t, tone: t === 'High trust' ? 'success' : t === 'Medium' ? 'warning' : 'accent' }) })), { label: 'Remove source', icon: 'x', onSelect: () => { const before = sources; setSources(sources.filter((x) => x.id !== id)); setParams({}, { replace: true }); toast(`${s.name} removed`, { action: { label: 'Undo', run: () => setSources(before) } }) } }]}><Icon name="more" /></Menu></div>
        <div className="detail">
          <div className="row" style={{ gap: 14 }}><Face s={s} size={52} /><div className="stack2"><h3 className="title">{s.name}</h3><span className="t2">{s.beat} · since {s.since} · {s.stories} {s.stories === 1 ? 'story' : 'stories'}</span></div></div>
          <div className="facts">
            <div className="card"><h3 className="small strong t2">How to reach</h3><dl><div><dt>Signal</dt><dd className="row mono t2" style={{ gap: 4 }}>{shown ? s.signal : masked(s.signal)}{/^\(?\d/.test(s.signal) && <IconButton icon="eye" size={14} className="sm" aria-pressed={shown} label={shown ? 'Hide number' : 'Show number'} onClick={() => setShown(!shown)} />}</dd></div><div><dt>Meet</dt><dd>{s.meet}</dd></div><div><dt>Best time</dt><dd>{s.best}</dd></div></dl></div>
            <div className="card"><h3 className="small strong t2">Trust</h3><dl><div><dt>Track record</dt><dd><Tag small tone={s.tone}>{s.trust}</Tag></dd></div><div><dt>Verified by</dt><dd>{s.by}</dd></div><div><dt>Last contact</dt><dd>{s.last}</dd></div></dl></div>
          </div>
          <div className="row" style={{ paddingBottom: 8 }}><h3 className="heading grow">Notes</h3><button type="button" className="link" onClick={() => { if (editing) toast('Notes saved for this session'); setEditing(!editing) }}><Icon name={editing ? 'check' : 'pen'} size={12} />{editing ? 'Done' : 'Edit'}</button></div>
          <div className="quote" style={{ borderRadius: 12, padding: 16 }}>{editing ? <textarea className="textarea" aria-label="Notes" autoFocus value={s.notes} onChange={(e) => patch({ notes: e.target.value })} /> : <p style={{ font: '400 16px/25px var(--serif)', letterSpacing: 0, maxWidth: 620 }}>{s.notes || <span className="t3">No notes yet.</span>}</p>}<p className="small t3 row" style={{ gap: 6, paddingTop: 8 }}><Icon name="lock" size={12} />Encrypted on this device</p></div>
          <h3 className="heading" style={{ padding: '24px 0 8px' }}>Linked stories</h3>
          {s.linked.map(([sid, st]) => { const story = stories.find((x) => x.id === sid); return story && <Link key={sid} to={`/stories/${sid}`} className="log"><Icon name="story" size={14} /><span className="grow link-row" style={{ fontWeight: 400 }}>{story.title}</span><span className="small t3">{sid} · {st}</span></Link> })}
          {!s.linked.length && <p className="t3">None yet.</p>}
        </div></>}
      </section>
      {adding && <AddSource onClose={() => setAdding(false)} onAdd={(x) => { setSources((all) => [x, ...all]); setAdding(false); setQ(''); setParams({ source: x.id }, { replace: true }); toast(`${x.name} added`) }} />}
    </div>
  )
}
