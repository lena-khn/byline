import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AgentTile } from '../components/Shell'
import { Button, Dialog, Empty, Field, Icon, IconTile, Menu, Select, Tabs, Tag, Toggle } from '../components/ui'
import { desks, type Monitor } from '../data'
import { uid, useApp } from '../store'

function NewMonitor({ url: first, onClose, onAdd }: { url: string; onClose: () => void; onAdd: (m: Monitor) => void }) {
  const [url, setUrl] = useState(first)
  const [name, setName] = useState('')
  const [every, setEvery] = useState('Hourly')
  const [notify, setNotify] = useState('Metro')
  const [error, setError] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const clean = url.trim().replace(/^https?:\/\//, '').replace(/\/$/, '')
    if (!/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(clean)) return setError('Paste a full web address, like council.gov/agendas.')
    onAdd({ id: uid('mon'), name: name.trim() || clean.split('/')[0], hint: clean, url: clean, every, notify, fresh: 0, checked: 'Not checked yet', tone: 'accent', paused: false, checks: 0, history: [] })
  }
  return (
    <Dialog title="New monitor" onClose={onClose}>
      <form className="col" style={{ gap: 14 }} onSubmit={submit}>
        <Field label="Page to watch" icon="globe" autoFocus value={url} onChange={(e) => { setUrl(e.target.value); setError('') }} placeholder="council.gov/agendas" aria-invalid={!!error} />
        {error && <p className="small c-danger" role="alert">{error}</p>}
        <Field label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Optional" />
        <div className="row" style={{ gap: 20 }}><div><span className="label">Check</span><Select label="How often" value={every} options={['Every 15 min', 'Every 30 min', 'Hourly', 'Daily']} onChange={setEvery} /></div><div><span className="label">Notify</span><Select label="Desk to notify" value={notify} options={desks} onChange={setNotify} /></div></div>
        <div className="dialog-foot"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit">Start watching</Button></div>
      </form>
    </Dialog>
  )
}

export default function Monitors() {
  const { monitors, setMonitors, addStory, stories, toast, inbox, setInbox } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const pasted = (location.state as { url?: string } | null)?.url
  const [params, setParams] = useSearchParams()
  const [adding, setAdding] = useState(!!pasted)
  const [tab, setTab] = useState<'active' | 'paused'>(monitors.find((m) => m.id === params.get('id'))?.paused ? 'paused' : 'active')
  const list = monitors.filter((m) => m.paused === (tab === 'paused'))
  const m = list.find((x) => x.id === params.get('id')) ?? list[0]
  const pick = (id: string) => setParams({ id }, { replace: true })
  const patch = (id: string, p: Partial<Monitor>) => setMonitors((all) => all.map((x) => (x.id === id ? { ...x, ...p } : x)))
  const settle = (outcome: string, tone?: 'success' | 'accent') => {
    if (!m) return
    const before = m
    const beforeInbox = inbox
    patch(m.id, { fresh: 0, doc: undefined, checked: 'Reviewed just now', history: [['Today', m.doc ? `${m.doc.split(' · ')[0].toLowerCase().replace(/^./, (c) => c.toUpperCase())} changed` : 'Page changed', outcome, tone], ...m.history] })
    if (m.id === 'port') setInbox((all) => all.map((i) => (i.id === 'waiting-4' ? { ...i, state: 'done', status: 'Done', dot: 'success' } : i)))
    return () => { patch(before.id, before); setInbox(beforeInbox) }
  }
  const open = () => { if (!m) return; settle('Became a story', 'success'); const s = addStory(m.id === 'port' ? 'Port board loses its say over Pier 7 subleases' : `New from ${m.name}`, m.notify, `From ${m.name}: ${m.note ?? ''}`); navigate(`/stories/${s.id}`); toast('Story created from the filing') }
  return (
    <div className="split">
      <section className="pane mon-list">
        <div className="bar"><Icon name="radar" /><h1 className="strong grow" style={{ fontSize: 14 }}>Monitors</h1><Button variant="primary" icon="plus" onClick={() => setAdding(true)}>New monitor</Button></div>
        <div style={{ padding: '10px 12px' }}><Tabs label="Monitors" value={tab} onChange={(t) => { setTab(t); setParams({}, { replace: true }) }} tabs={[{ id: 'active', label: 'Active', count: monitors.filter((x) => !x.paused).length }, { id: 'paused', label: 'Paused', count: monitors.filter((x) => x.paused).length }]} /></div>
        <div className="mon-items">
          {list.map((x) => <button key={x.id} type="button" className="mon" aria-pressed={x.id === m?.id} onClick={() => pick(x.id)}><IconTile icon="radar" tone={x.paused ? 'neutral' : x.tone} /><span className="stack2 grow"><span className="strong trunc">{x.name}</span><span className="small t3 trunc">{x.hint}</span></span><span className="col" style={{ gap: 4, alignItems: 'flex-end' }}>{x.fresh > 0 && <span className="pill-tag" style={{ fontWeight: 500, color: 'var(--text)', background: 'var(--bg-hover)' }}>{x.fresh} new</span>}<span className="small t3">{x.checked}</span></span></button>)}
          {!list.length && <Empty title={tab === 'paused' ? 'Nothing paused' : 'No active monitors'} />}
        </div>
        <p className="small t3 row" style={{ padding: '16px 18px' }}><Icon name="link" size={14} />Tip: paste any URL into Home to start a monitor.</p>
      </section>
      <section className="pane grow">
        {m && <>
          <div className="bar"><h2 className="strong trunc" style={{ fontSize: 14 }}>{m.name}</h2><Tag tone={m.paused ? 'neutral' : 'success'}>{m.paused ? 'Paused' : 'Watching'}</Tag><span className="grow" /><span className="t2">{m.paused ? 'Resume' : 'Pause'}</span><Toggle label={`Watch ${m.name}`} on={!m.paused} onChange={(on) => { patch(m.id, { paused: !on, checked: on ? 'Resumed just now' : 'Paused just now' }); setTab(on ? 'active' : 'paused'); pick(m.id); toast(on ? `Watching ${m.name} again` : `${m.name} is paused`) }} />
            <Menu className="icon-btn" label="More" align="end" items={[{ label: 'Delete monitor', icon: 'x', onSelect: () => { const before = monitors; setMonitors((all) => all.filter((x) => x.id !== m.id)); setParams({}, { replace: true }); toast('Monitor deleted', { action: { label: 'Undo', run: () => setMonitors(before) } }) } }]}><Icon name="more" /></Menu></div>
          <div className="detail">
            <div className="toolbar"><span className="chip"><Icon name="globe" size={14} />{m.url}</span>
              <Menu className="chip" label="How often" items={['Every 15 min', 'Every 30 min', 'Hourly', 'Daily'].map((o) => ({ label: o, checked: o === m.every, onSelect: () => patch(m.id, { every: o }) }))}><Icon name="clock" size={14} />{m.every}</Menu>
              <Menu className="chip" label="Who to notify" items={desks.map((o) => ({ label: o, checked: o === m.notify, onSelect: () => patch(m.id, { notify: o }) }))}><Icon name="bell" size={14} />Notify {m.notify}</Menu></div>
            {m.doc ? <>
              <div className="row" style={{ paddingTop: 24 }}><h3 className="heading grow">What changed</h3><span className="small t3">{m.checked.replace('Changed ', '')}</span></div>
              <div className="redline">
                <div className="redline-doc"><span className="mono t3">{m.doc}</span><p>{m.before}<del>{m.removed}</del> <ins>{m.added}</ins></p></div>
                <div className="note"><AgentTile id="port-watch" size={22} /><div className="grow"><p><b style={{ fontWeight: 600 }}>Port watch:</b> {m.note}</p><div className="row" style={{ gap: 16, paddingTop: 10, flexWrap: 'wrap' }}><Button variant="primary" onClick={open}>Open as story</Button>
                  <button type="button" className="link" onClick={() => { const undo = settle(m.id === 'port' ? 'Added to Water contracts' : 'Added to Bridge closures', 'accent'); toast(`Added to ${m.id === 'port' ? 'Water contracts' : 'Bridge closures'}`, { action: { label: 'Undo', run: () => undo?.() } }) }}>Add to {m.id === 'port' ? 'Water contracts' : 'Bridge closures'}</button>
                  <button type="button" className="link" onClick={() => { const undo = settle('Not news'); toast('Marked as not news', { action: { label: 'Undo', run: () => undo?.() } }) }}>Not news</button></div></div></div>
              </div>
            </> : <div className="card" style={{ margin: '24px 0 28px' }}><Empty title={m.checks ? 'Nothing new since the last check' : 'First check hasn’t run yet'}>{m.checks ? m.checked : 'Checking pages needs a backend, which this build doesn’t include.'}</Empty></div>}
            <div className="row" style={{ paddingBottom: 8 }}><h3 className="heading grow">Earlier</h3><span className="small t3">{m.checks} checks this month</span></div>
            {m.history.map(([date, what, result, tone], i) => { const s = result === 'Became a story' && date === 'Today' ? stories[0] : null; return <div key={date + i} className="hist"><span className="mono t3">{date}</span><span className="grow">{what}</span><span className={`small ${tone ? `c-${tone}` : 't3'}`}>{s ? <button type="button" className="link" style={{ color: 'inherit' }} onClick={() => navigate(`/stories/${s.id}`)}>{result}</button> : result}</span></div> })}
          </div>
        </>}
      </section>
      {adding && <NewMonitor url={pasted ?? ''} onClose={() => { setAdding(false); navigate(location.pathname, { replace: true, state: null }) }} onAdd={(x) => { setMonitors((all) => [...all, x]); setAdding(false); setTab('active'); navigate(`/monitors?id=${x.id}`, { replace: true, state: null }); toast('Monitor added') }} />}
    </div>
  )
}
