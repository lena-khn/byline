import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Icon, IconButton, IconTile, Menu, SettingRow, Tag, Toggle, type Tone } from '../components/ui'
import { useApp } from '../store'

type Step = { id: string; title: string; icon: string; tone: Tone; detail: string; io: [string, string]; speed: number }
const baseSteps: Step[] = [
  { id: 'start', title: 'Calendar event started', icon: 'calendar', tone: 'accent', detail: 'Fri 10:30 – 11:00 · Zoom · Maya Kovač, Carlos Ruiz', io: ['Calendar event', 'Attendees, call link'], speed: 40 },
  { id: 'gate', title: 'On the record?', icon: 'workflow', tone: 'agent', detail: 'Condition met: the invite says “on the record” and has a call link.', io: ['Invite text', 'Yes, on the record'], speed: 30 },
  { id: 'record', title: 'Record the call', icon: 'mic', tone: 'danger', detail: '32 min · ended 11:02 · consent noted at 00:14', io: ['Call link', 'Audio, 32 min'], speed: 14 },
  { id: 'write', title: 'Transcribe and pull quotes', icon: 'file', tone: 'agent', detail: 'Speaker 2 of 2 · 9 quotes found', io: ['Audio, 32 min', 'Transcript, 9 quotes'], speed: 6 },
  { id: 'check', title: 'Check names and numbers', icon: 'check', tone: 'success', detail: '4 names and 6 numbers checked', io: ['Transcript', '10 checks passed'], speed: 12 },
  { id: 'send', title: 'Send quotes to the reporter', icon: 'hash', tone: 'warning', detail: 'Quotes filed to Bridge closures', io: ['9 quotes', 'Story updated'], speed: 25 },
]
const extras: Step[] = [
  { id: 'x-copy', title: 'Notify the copy desk', icon: 'mail', tone: 'accent', detail: 'Copy desk notified', io: ['Quotes', 'Message'], speed: 25 },
  { id: 'x-vault', title: 'Save audio to the vault', icon: 'lock', tone: 'success', detail: 'Audio encrypted and stored', io: ['Audio', 'Vault entry'], speed: 20 },
  { id: 'x-task', title: 'Create follow-up tasks', icon: 'list', tone: 'agent', detail: '3 follow-ups added', io: ['Transcript', '3 tasks'], speed: 20 },
]
const spine = [{ x: 287, y: 49 }, { x: 287, y: 139 }, { x: 135, y: 269 }, { x: 135, y: 379 }, { x: 135, y: 489 }, { x: 135, y: 599 }]
const pos = (i: number) => spine[i] ?? { x: 135, y: 599 + (i - 5) * 90 }
const labels: Record<number, [string, number, number]> = { 3: ['After the call ends', 270, 333], 4: ['When the transcript is ready', 270, 443], 5: ['When every check passes', 270, 553] }

export default function Flow() {
  const { toast, copyLink } = useApp()
  const navigate = useNavigate()
  const [enabled, setEnabled] = useState(true)
  const [tab, setTab] = useState('Flow editor')
  const [steps, setSteps] = useState(baseSteps)
  const [run, setRun] = useState({ at: 3, pct: 64, live: false })
  const [picked, setPicked] = useState('')
  const [io, setIo] = useState('')
  const [zoom, setZoom] = useState(1)
  const [version, setVersion] = useState(12)
  const [deployed, setDeployed] = useState(0)
  const [opts, setOpts] = useState({ consent: true, vault: true, ping: false })
  const finished = run.at >= steps.length

  useEffect(() => {
    if (!run.live) return
    const t = setInterval(() => setRun((r) => {
      if (r.at >= steps.length) return { ...r, live: false }
      const pct = r.pct + steps[r.at].speed
      return pct >= 100 ? { ...r, at: r.at + 1, pct: 0, live: r.at + 1 < steps.length } : { ...r, pct }
    }), 160)
    return () => clearInterval(t)
  }, [run.live, steps])
  const test = () => { setTab('Flow editor'); setRun({ at: 0, pct: 0, live: true }) }
  const change = (next: Step[]) => { setSteps(next); setVersion((v) => v + 1); setRun({ at: 0, pct: 0, live: false }) }
  const state = (i: number) => (i < run.at ? 'done' : i === run.at && (run.live || run.pct > 0) ? 'running' : '')
  const edge = (i: number) => (i <= run.at && (i < run.at || run.live || run.pct > 0) ? 'var(--success)' : 'var(--border-strong)')
  const arrow = (x: number, y: number) => `M${x - 4} ${y - 5}l4 5 4-5`
  const height = pos(steps.length - 1).y + 175
  const tabs = [['Settings', 'settings'], ['Evals', 'check'], ['Flow editor', 'workflow'], ['Runs', 'list']]
  return (
    <>
      <div className="flow-bar">
        <h1 className="strong" style={{ fontSize: 14 }}>Interview transcriber</h1><Toggle label="Turn workflow on" on={enabled} onChange={(v) => { setEnabled(v); toast(v ? 'Workflow is on' : 'Workflow is paused') }} />
        <div className="flow-tabs" role="tablist" aria-label="Workflow">{tabs.map(([t, icon]) => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}><Icon name={icon} size={14} />{t}</button>)}</div>
        <span className="grow" />
        <Button icon="external" onClick={copyLink}>Share</Button>
        <Button icon="play" disabled={run.live} style={{ background: 'var(--accent-subtle)', borderColor: 'var(--accent-border)', color: 'var(--accent-on)' }} onClick={test}>Test</Button>
        <Button variant="primary" disabled={!finished || deployed === version} title={finished ? undefined : 'Finish a test run first'} onClick={() => { setDeployed(version); toast(`Version ${version} is live`) }}>{deployed === version ? 'Deployed' : 'Deploy'}</Button>
      </div>
      {tab === 'Flow editor' && <div className="split">
        <div className="canvas-wrap">
          <div className="canvas-scroll" tabIndex={0} aria-label="Workflow canvas" onClick={() => setPicked('')}>
            <div style={{ width: 844 * zoom, height: height * zoom, margin: '0 auto' }}>
              <div className="canvas" style={{ height, transform: `scale(${zoom})` }}>
                <svg className="edges" width="844" height={height} fill="none" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                  <g stroke="var(--border-strong)"><path d={`M422 181v37h218v51${arrow(640, 269)}`} /><path d={`M140 181v55h122v33${arrow(262, 269)}`} /></g>
                  <path stroke={edge(1)} d={`M422 91v48${arrow(422, 139)}`} /><path stroke={edge(2)} d={`M422 181v37H278v51${arrow(278, 269)}`} />
                  {steps.slice(3).map((s, k) => { const i = k + 3; const a = pos(i - 1).y + 42; const b = pos(i).y; return <path key={s.id} stroke={edge(i)} d={`M270 ${a}V${b}${arrow(270, b)}`} /> })}
                  <path stroke="var(--border-strong)" d={`M270 ${pos(steps.length - 1).y + 42}v24`} />
                </svg>
                <span className="edge-label" style={{ left: 345, top: 206 }}>On the record</span><span className="edge-label" style={{ left: 560, top: 206 }}>Background only</span>
                {Object.values(labels).map(([t, x, y]) => <span key={t} className="edge-label" style={{ left: x, top: y }}>{t}</span>)}
                <div className="node" style={{ left: 25, top: 139, width: 230 }}><IconTile icon="mic" tone="warning" size={13} className="s22" />Phone call forwarded</div>
                <div className="node" style={{ left: 490, top: 269, width: 300 }}><IconTile icon="pen" tone="accent" size={13} className="s22" />Log a note, don’t record</div>
                {steps.map((s, i) => (
                  <button key={s.id} type="button" className={`node ${state(i)}`} aria-pressed={picked === s.id} style={{ left: pos(i).x, top: pos(i).y, width: 270 }} onClick={(e) => { e.stopPropagation(); setPicked(s.id); document.getElementById(`run-${s.id}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }}>
                    <IconTile icon={s.icon} tone={s.tone} size={13} className="s22" />{s.title}
                    {state(i) === 'done' && <span className="ok-dot s16"><Icon name="check" size={10} /></span>}{state(i) === 'running' && <><span className="grow" /><Icon name="loader" size={13} className="spin" /></>}
                    {i > 5 && picked === s.id && <><span className="grow" /><span className="small t3" role="button" tabIndex={0} onClick={(e) => { e.stopPropagation(); change(steps.filter((x) => x.id !== s.id)) }} onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); change(steps.filter((x) => x.id !== s.id)) } }}>Remove</span></>}
                  </button>
                ))}
                <div style={{ position: 'absolute', left: 224, top: pos(steps.length - 1).y + 66 }} onClick={(e) => e.stopPropagation()}><Menu className="chip" label="Add step" items={extras.filter((x) => !steps.some((s) => s.id === x.id)).map((x) => ({ label: x.title, icon: x.icon, onSelect: () => change([...steps, x]) }))}><Icon name="plus" size={14} />Add step</Menu></div>
              </div>
            </div>
          </div>
          <span className="chip" style={{ position: 'absolute', right: 16, top: 16 }}><Icon name="check" size={13} className="c-success" />Saved · v{version}</span>
          <div className="zoom"><button type="button" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(1)))}>−</button><button type="button" aria-label="Reset zoom" onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</button><button type="button" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(1)))}>+</button></div>
        </div>
        <aside className="pane run" aria-label="Test run">
          <div className="bar" style={{ height: 56 }}><IconTile icon="calendar" tone="accent" size={13} className="s22" /><div className="stack2 grow" style={{ gap: 0 }}><span className="strong">Test run</span><span className="small t3">{run.live ? 'Running' : finished ? 'Finished' : run.at === 0 ? 'Not started' : 'Paused'}</span></div><Button icon="refresh" onClick={test} disabled={run.live}>Retry</Button></div>
          <div className="run-body">
            <span className="small t3">Friday, 10:30 AM</span>
            {steps.slice(0, run.at + 1).map((s, i) => (
              <div key={s.id} id={`run-${s.id}`}>
                <div className="card run-step" style={picked === s.id ? { borderColor: 'var(--blue)' } : undefined}>
                  <div className="row" style={{ gap: 10 }}><IconTile icon={s.icon} tone={s.tone} size={13} className="s22" /><span className="strong grow trunc">{i === 0 ? 'Interview: Cllr. Ruiz' : s.title}</span>{i < run.at ? <span className="ok-dot s14"><Icon name="check" size={8} /></span> : <span className="small strong row c-run" style={{ gap: 4 }}><Icon name="loader" size={13} className={run.live ? 'spin' : ''} />{Math.min(run.pct, 99)}%</span>}</div>
                  <span className="small t3">{s.detail}{s.id === 'write' && i === run.at ? ' so far' : ''}</span>
                  {i === run.at && <div className="progress" role="progressbar" aria-label={s.title} aria-valuenow={run.pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${run.pct}%` }} /></div>}
                  {io === s.id && <dl className="small" style={{ borderTop: '1px solid var(--border)', marginTop: 8, paddingTop: 8, display: 'grid', gridTemplateColumns: '52px 1fr', gap: 4 }}><dt className="t3">Input</dt><dd>{s.io[0]}</dd><dt className="t3">Output</dt><dd>{i < run.at ? s.io[1] : 'Still running'}</dd></dl>}
                </div>
                <div style={{ display: 'flex', paddingTop: 4 }}><IconButton className="sm" size={13} icon="refresh" label="Run again from here" disabled={run.live} onClick={() => setRun({ at: i, pct: 0, live: true })} /><IconButton className="sm" size={13} icon="eye" label="Inputs and outputs" aria-expanded={io === s.id} onClick={() => setIo(io === s.id ? '' : s.id)} /></div>
              </div>
            ))}
            {finished ? <div className="row small c-success" style={{ background: 'var(--success-subtle)', borderRadius: 10, padding: '10px 12px' }}><Icon name="check" size={14} />Every step passed. Ready to deploy.</div>
              : steps[run.at + 1] && <div className="row small t2" style={{ background: 'var(--bg-subtle)', borderRadius: 10, padding: '10px 12px' }}><Icon name="clock" size={14} />Up next: {steps[run.at + 1].title.toLowerCase()}</div>}
          </div>
        </aside>
      </div>}
      {tab !== 'Flow editor' && <div className="set-body" style={{ maxWidth: 720 }}>
        <h2 className="title" style={{ paddingBottom: 16 }}>{tab}</h2>
        {tab === 'Settings' && <div className="card"><SettingRow title="Ask for consent first" hint="Plays a notice before any recording starts"><Toggle label="Ask for consent first" on={opts.consent} onChange={(v) => setOpts({ ...opts, consent: v })} /></SettingRow><SettingRow title="Keep audio in the source vault" hint="Encrypted with your newsroom’s keys"><Toggle label="Keep audio in the source vault" on={opts.vault} onChange={(v) => setOpts({ ...opts, vault: v })} /></SettingRow><SettingRow title="Tell the editor when it’s done" hint="Sends a note to the story’s editor"><Toggle label="Tell the editor when it’s done" on={opts.ping} onChange={(v) => setOpts({ ...opts, ping: v })} /></SettingRow></div>}
        {tab === 'Evals' && [['Speaker names match the invite', '24 of 24'], ['Quotes match the audio', '61 of 62'], ['Never records background calls', '12 of 12']].map(([t, n]) => <div key={t} className="log"><span className="grow">{t}</span><Tag tone={n.startsWith('61') ? 'warning' : 'success'}>{n} passed</Tag></div>)}
        {tab === 'Runs' && [['Interview: Cllr. Ruiz', 'Today, 10:30', '/planning'], ['Lena Park, DOT bridge engineer', 'Today, 9:30', '/interview'], ['Port director', 'Mon 16, 10:30', '/planning']].map(([t, w, to], i) => <button key={t} type="button" className="log" style={{ width: '100%' }} onClick={() => (i ? navigate(to) : setTab('Flow editor'))}><span className="grow link-row">{t}</span><span className="small t3">{w}</span><Tag tone={i ? 'success' : 'accent'}>{i ? 'Finished' : 'Test'}</Tag></button>)}
      </div>}
    </>
  )
}
