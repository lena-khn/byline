import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import Prompt from '../components/Prompt'
import { AgentTile } from '../components/Shell'
import { Button, Icon, Menu, Select, SettingRow, Tabs, Tag, Toggle } from '../components/ui'
import { agentNames } from '../data'
import { useApp } from '../store'

type Msg = { from: 'you' | 'agent'; text: string }
const skillsFor: Record<string, [string, string][]> = {
  'fact-checker': [['Check a claim', 'Finds the evidence behind one sentence'], ['Reconcile numbers', 'Compares figures with official data'], ['Check names', 'Confirms spelling, titles and roles'], ['Trace a quote', 'Matches quotes to the recording']],
  'port-watch': [['Compare filings', 'Shows what changed between versions'], ['Summarize minutes', 'Pulls votes and decisions from board minutes']],
  'morning-brief': [['Read the wires', 'Collects overnight stories for your desk'], ['Write the brief', 'Five lines, each linked to its source']],
}
const about: Record<string, string> = { 'fact-checker': 'Matches every claim in a draft to a source. Never publishes.', 'port-watch': 'Reads new port authority filings and tells you what changed.', 'morning-brief': 'Sums up overnight wires for your desk before the 9:00 meeting.' }

function answer(q: string, id: string): string {
  const t = q.toLowerCase()
  if (id === 'fact-checker') {
    if (/commut|40,?000|31,?500|traffic|number/.test(t)) return 'DOT’s November 2026 count puts daily crossings at 31,500, on page 4. The draft says 40,000, and I found no source for that figure.'
    if (/reopen|march/.test(t)) return 'Only Cllr. Ruiz has given March 3. The mayor’s office would not confirm a date, so this needs a second source.'
    if (/ferry/.test(t)) return 'The doubled ferry capacity comes from the port authority alone. Lena Brandt’s office would be a good second source.'
    if (/week|repair|long/.test(t)) return 'Six weeks matches the mayor’s 9:30 am briefing and Lena Park’s interview at 19:37.'
    if (/crack|2022|inspect/.test(t)) return 'The 2022 date rests on one inspection memo from the vault. I’d hold it until DOT confirms the memo.'
    if (/check|claim|draft/.test(t)) return 'I checked the bridge closures draft: 1 claim conflicts with a source, 3 rest on one source, and 3 are supported. The result above has each one.'
    return 'I can answer from the seven claims in the bridge closures draft. Try asking about the commuter number, the repair time or the reopening date.'
  }
  if (id === 'port-watch') return /pier|sublease|lease/.test(t) ? 'Rev. 3 removes board approval for subleases at Pier 7. Open the monitor to see the old and new wording side by side.' : 'I only read port authority filings. Ask me about the Pier 7 lease or the latest board minutes.'
  return 'I put the brief together once each morning. Ask your question in the Fact-checker if you need a source checked.'
}

function ClaimResult() {
  const { claims, setClaims, toast, addTask, approved, verifySupported } = useApp()
  const [open, setOpen] = useState(false)
  const [later, setLater] = useState(false)
  const fixed = claims.find((c) => c.id === 'c1')?.fixed
  const oneSource: [string, string, string][] = [['Closure lasts at least six weeks', 'City press release', 'Call DOT press office'], ['Ferry capacity doubled Monday', 'Port authority', 'Call Lena Brandt'], ['Second bridge reopens March 3', 'Cllr. Ruiz', 'Call Mayor’s office']]
  return (
    <>
      <div className="result">
        <div className="result-head"><Icon name="story" size={14} /><Link to="/stories/MET-142" className="serif strong trunc grow">Bridge closures leave east side commuters stranded</Link><span className="small t3 hide-sm">v4 · Maya Kovač</span></div>
        <div className="result-sec"><Tag small tone={fixed ? 'success' : 'danger'}>{fixed ? 'Fixed' : 'Conflict'}</Tag><span className="small t3">1 claim</span></div>
        <div className="result-line"><div className="stack2" style={{ width: 'auto', flex: 1, gap: 4 }}><span className="strong"><del className="t3">40,000</del> <ins className="c-success" style={{ textDecoration: 'none', fontWeight: 600 }}>31,500</ins> commuters cross each day</span><span className="small t3 row" style={{ gap: 6 }}><Icon name="link" size={12} />DOT traffic count, Nov 2026 · p. 4</span></div>
          <Button disabled={!!fixed} onClick={() => { setClaims((s) => s.map((x) => (x.id === 'c1' ? { ...x, fixed: '31,500' } : x))); toast('Changed to 31,500 in the draft') }}>{fixed ? 'Fixed' : 'Fix in draft'}</Button></div>
        <div className="result-sec"><Tag small tone="warning">One source</Tag><span className="small t3">3 claims</span></div>
        {oneSource.map(([c, s, a]) => <div key={c} className="result-line"><span>{c}</span><span className="small t3 grow">{s}</span><button type="button" className="link" onClick={() => addTask(a)}><Icon name="users" size={13} />{a}</button></div>)}
        <button type="button" className="result-sec" aria-expanded={open} onClick={() => setOpen(!open)}><Tag small tone="success">Supported</Tag><span className="small t3">3 claims</span><span className="grow" /><span className="small t3 hide-sm">Repair cost, inspection memo, bus reroute</span><Icon name="chevron-down" size={14} className={open ? 'flip' : ''} /></button>
        {open && claims.filter((c) => c.verdict === 'Supported').map((c) => <div key={c.id} className="result-line" style={{ paddingTop: 0 }}><span>{c.text}</span><span className="small t3 grow">{c.source}</span></div>)}
      </div>
      <div className="approval" style={{ paddingTop: 16 }}>{approved ? <><span className="ok-dot s16"><Icon name="check" size={10} /></span><span className="t2">Signed off. The 3 supported claims are verified.</span></> : later ? <><span className="t2 grow">Okay, I’ll keep them ready.</span><Button variant="ghost" onClick={() => setLater(false)}>Undo</Button></> : <><span className="grow">Sign off the 3 supported claims?</span><Button variant="ghost" onClick={() => setLater(true)}>Not yet</Button><Button variant="primary" icon="check" onClick={verifySupported}>Sign off</Button></>}</div>
    </>
  )
}

const intro: Record<string, { ask: string; status: string; body: () => ReactNode }> = {
  'fact-checker': { ask: 'Check the claims in the bridge closures draft', status: 'checked 7 claims in 41s', body: () => <ClaimResult /> },
  'port-watch': { ask: 'What changed in the Pier 7 lease?', status: 'compared 2 versions', body: () => <><p>The new revision lets the tenant sublease to affiliated entities without board approval. The old wording required a vote.</p><p><Link to="/monitors" className="link accent">See the redline <Icon name="arrow-up-right" size={12} /></Link></p></> },
  'morning-brief': { ask: 'Brief me on overnight wires', status: 'read 5 stories in your workspace', body: () => <ul style={{ display: 'grid', gap: 8, paddingTop: 10 }}>{[['Two east river crossings stay closed; repairs may take six weeks.', '/stories/MET-142'], ['Port authority loosened sublease rules at Pier 7.', '/stories/INV-029'], ['Council votes on the budget today. Your draft is due at 4:00 pm.', '/stories/MET-139'], ['Heat records fell in 11 of 14 stations.', '/stories/CLI-077'], ['Flood map puts 2,300 more homes at risk.', '/stories/CLI-074']].map(([t, to]) => <li key={to} className="row" style={{ alignItems: 'baseline' }}><i className="dot tone-neutral" style={{ width: 4, height: 4, translate: '0 -3px' }} /><Link to={to} className="link-row" style={{ fontWeight: 400 }}>{t}</Link></li>)}</ul> },
}

function Configure({ id }: { id: string }) {
  const [tab, setTab] = useState<'skills' | 'knowledge' | 'autonomy' | 'connections'>('autonomy')
  const [v, setV] = useState({ mode: 'Suggest, I approve', credits: '50 credits', reads: 'Web, archive, wires', length: 'Balanced', cites: 'Inline links' })
  const [on, setOn] = useState<Record<string, boolean>>({ verify: true, archive: true, wires: true, style: true, drive: true, slack: false, docs: true })
  const flip = (k: string) => (x: boolean) => setOn({ ...on, [k]: x })
  const sel = (k: keyof typeof v, label: string, options: string[]) => <Select label={label} value={v[k]} options={options} onChange={(x) => setV({ ...v, [k]: x })} />
  const skills = skillsFor[id]
  return (
    <aside className="pane config" aria-label="Configure agent">
      <div className="bar"><Icon name="settings" /><h2 className="strong" style={{ fontSize: 14 }}>Configure agent</h2></div>
      <div style={{ padding: '10px 16px', overflowX: 'auto' }}><Tabs label="Configure" value={tab} onChange={setTab} tabs={[{ id: 'skills', label: 'Skills', count: skills.length }, { id: 'knowledge', label: 'Knowledge' }, { id: 'autonomy', label: 'Autonomy' }, { id: 'connections', label: 'Connections', count: 3 }]} /></div>
      <div className="config-body">
        {tab === 'autonomy' && <>
          <h3 className="heading">Autonomy</h3><p className="small t3" style={{ marginBottom: 4 }}>Decide what this agent can do alone, and what needs a human.</p>
          <div className="card">
            <SettingRow title="Mode" hint="How much it does before asking you">{sel('mode', 'Mode', ['Suggest, I approve', 'Suggest only', 'Act, then tell me'])}</SettingRow>
            <SettingRow title="Mark claims verified" hint="Still shows up in your inbox first"><Toggle label="Mark claims verified" on={on.verify} onChange={flip('verify')} /></SettingRow>
            <SettingRow title="Publish or edit live copy" hint="Off for every agent on Desk plan"><Toggle label="Publish or edit live copy" on={false} disabled onChange={() => {}} /></SettingRow>
            <SettingRow title="Contact sources" hint="Agents never email people for you"><Toggle label="Contact sources" on={false} disabled onChange={() => {}} /></SettingRow>
          </div>
          <h4 className="small strong t3" style={{ paddingTop: 8 }}>Limits</h4>
          <div className="card"><SettingRow title="Credits per run" hint="Stops and asks above this">{sel('credits', 'Credits per run', ['25 credits', '50 credits', '100 credits'])}</SettingRow><SettingRow title="Sources it can read" hint="Where it looks for evidence">{sel('reads', 'Sources it can read', ['Web, archive, wires', 'Archive only', 'Archive and wires'])}</SettingRow></div>
          <h4 className="small strong t3" style={{ paddingTop: 8 }}>Tone</h4>
          <div className="card"><SettingRow title="Response length" hint="How long its notes are">{sel('length', 'Response length', ['Short', 'Balanced', 'Detailed'])}</SettingRow><SettingRow title="Citations" hint="How it links evidence">{sel('cites', 'Citations', ['Inline links', 'Footnotes'])}</SettingRow></div>
        </>}
        {tab === 'skills' && <><h3 className="heading">Skills</h3><p className="small t3" style={{ marginBottom: 4 }}>Small, written instructions this agent follows.</p><div className="card" style={{ overflow: 'hidden' }}>{skills.map(([name, hint], i) => <Link key={name} to={`/agents/${id}/skills/${i}`} className="skill-link"><Icon name="zap" size={14} /><span className="stack2 grow"><span className="strong">{name}</span><span className="small t3">{hint}</span></span><Icon name="chevron-right" size={14} /></Link>)}</div></>}
        {tab === 'knowledge' && <><h3 className="heading">Knowledge</h3><p className="small t3" style={{ marginBottom: 4 }}>What it reads before it answers.</p><div className="card"><SettingRow title="Newsroom archive" hint="40 years of published stories"><Toggle label="Newsroom archive" on={on.archive} onChange={flip('archive')} /></SettingRow><SettingRow title="AP wires" hint="Updated every few minutes"><Toggle label="AP wires" on={on.wires} onChange={flip('wires')} /></SettingRow><SettingRow title="Style guide" hint="AP style plus house rules"><Toggle label="Style guide" on={on.style} onChange={flip('style')} /></SettingRow></div></>}
        {tab === 'connections' && <><h3 className="heading">Connections</h3><p className="small t3" style={{ marginBottom: 4 }}>Where this agent can post its results.</p><div className="card"><SettingRow title="Byline inbox" hint="Always on"><Toggle label="Byline inbox" on disabled onChange={() => {}} /></SettingRow><SettingRow title="Slack" hint="#metro-desk"><Toggle label="Slack" on={on.slack} onChange={flip('slack')} /></SettingRow><SettingRow title="Google Docs" hint="Comments on drafts"><Toggle label="Google Docs" on={on.docs} onChange={flip('docs')} /></SettingRow></div></>}
      </div>
    </aside>
  )
}

function AgentView({ id }: { id: string }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [view, setView] = useState<'chat' | 'log'>('chat')
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [busy, setBusy] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const asked = useRef(false)
  const name = agentNames[id]
  const send = (text: string) => {
    setMsgs((m) => [...m, { from: 'you', text }]); setBusy(true)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => { setMsgs((m) => [...m, { from: 'agent', text: answer(text, id) }]); setBusy(false) }, 900)
  }
  useEffect(() => {
    const ask = (location.state as { ask?: string } | null)?.ask
    if (ask && !asked.current) { asked.current = true; navigate(location.pathname, { replace: true, state: null }); send(ask) }
  })
  useEffect(() => { if (msgs.length) end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }) }, [msgs, busy])
  const start = intro[id]
  const log = id === 'port-watch' ? [['11:12 am', 'Compared Pier 7 lease, Rev. 2 and 3', '9 credits'], ['Dec 19', 'Read board minutes', '6 credits']] : id === 'morning-brief' ? [['7:30 am', 'Wrote today’s brief', '14 credits'], ['Yesterday', 'Wrote the Dec 19 brief', '13 credits']] : [['11:42 am', 'Marked 3 claims ready for sign-off', '12 credits'], ['11:40 am', 'Checked 7 claims in Bridge closures', '31 credits'], ['10:58 am', 'Read the DOT traffic count', '4 credits'], ['Yesterday', 'Checked 5 claims in Library hours', '18 credits']]
  const who = <div className="row"><AgentTile id={id} check={id === 'fact-checker'} /><b className="strong">{name}</b></div>
  return (
    <div className="split">
      <section className="pane chat">
        <div className="bar"><Icon name="bot" /><div className="crumbs"><span>Agents</span><i>/</i><Menu className="row" label="Switch agent" items={Object.entries(agentNames).map(([a, n]) => ({ label: n, checked: a === id, onSelect: () => navigate(`/agents/${a}`) }))}><span className="strong">{name}</span><Icon name="chevron-down" size={12} /></Menu></div><span className="grow" /><Tabs label="View" value={view} onChange={setView} tabs={[{ id: 'chat', label: 'Chat' }, { id: 'log', label: 'Run log' }]} /></div>
        <div className="chat-body">
          <div className="row" style={{ gap: 12, paddingBottom: 28, borderBottom: '1px solid var(--border)' }}><AgentTile id={id} size={32} /><div className="stack2 grow"><h1 className="strong" style={{ fontSize: 14 }}>{name}</h1><span className="small t3">{about[id]}</span></div><span className="small t3 hide-sm">{skillsFor[id].length} skills · Approval required</span></div>
          {view === 'log' ? <ul style={{ paddingTop: 12 }}>{log.map(([t, what, cost]) => <li key={what} className="log"><span className="small t3" style={{ width: 70 }}>{t}</span><span className="grow">{what}</span><span className="small t3">{cost}</span></li>)}</ul> : <>
            <div style={{ paddingTop: 20 }}><p className="bubble">{start.ask}</p></div>
            <div className="reply"><div className="row"><AgentTile id={id} check={id === 'fact-checker'} /><b className="strong">{name}</b><span className="small t3">· {start.status}</span></div>{start.body()}</div>
            {msgs.map((m, i) => (m.from === 'you' ? <div key={i} style={{ paddingTop: 24 }}><p className="bubble">{m.text}</p></div> : <div key={i} className="reply">{who}<p>{m.text}</p></div>))}
            {busy && <div className="reply row t3" role="status"><Icon name="loader" size={14} className="spin" />Looking through sources…</div>}
            <div ref={end} />
          </>}
        </div>
        {view === 'chat' && <div className="composer"><Prompt placeholder="Ask a follow-up…" onSend={send} /></div>}
      </section>
      <Configure id={id} />
    </div>
  )
}

export default function Agent() {
  const { id = 'fact-checker' } = useParams()
  const known = id in intro ? id : 'fact-checker'
  return <AgentView key={known} id={known} />
}
