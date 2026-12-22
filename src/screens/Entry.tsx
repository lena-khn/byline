import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AgentTile, useInvite } from '../components/Shell'
import { Button, Field, Icon, SettingRow, Tag, Toggle, type Tone } from '../components/ui'
import { useApp } from '../store'

export const Brand = ({ size = 22 }: { size?: number }) => <Link to="/" className="brand" style={{ fontSize: size * 0.9 }}><img src="/img/mark.svg" alt="" width={size} height={size} />Byline</Link>

export function SignIn() {
  const { notConnected } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [art, setArt] = useState<'ask' | 'yes' | 'no'>('ask')
  const submit = (e: FormEvent) => { e.preventDefault(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return setError('Enter your full work email, like maya@northbeam.news.'); navigate('/home') }
  return (
    <div className="signin">
      <header><Brand /></header>
      <main>
        <form onSubmit={submit} noValidate>
          <h1 className="title">Sign in to Byline</h1><p className="t2">Welcome back. Your desk is waiting.</p>
          <Button onClick={() => notConnected('Google sign-in')}><Icon name="globe" size={14} />Continue with Google</Button><Button onClick={() => notConnected('Microsoft sign-in')}><Icon name="key" size={14} />Continue with Microsoft</Button>
          <div className="or small t3">or</div>
          <Field label="Work email" type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError('') }} placeholder="maya@northbeam.news" aria-invalid={!!error} />
          {error && <p className="small c-danger" role="alert">{error}</p>}
          <Button type="submit" variant="primary">Sign in</Button>
          <button type="button" className="link accent" style={{ fontSize: 14, margin: '6px auto 0' }} onClick={() => notConnected('Single sign-on')}>Use single sign-on (SSO)</button>
          <p className="small t3" style={{ textAlign: 'center', paddingTop: 28 }}>New to Byline? <Link to="/onboarding" className="link accent">Start a 14-day trial</Link></p>
        </form>
      </main>
      <aside className="art">
        <div className="art-stack">
          <span className="art-pill small strong"><span className="ok-dot s16"><Icon name="check" size={10} /></span>Transcript ready · 42 min</span>
          <div className="art-card"><div className="row"><AgentTile id="fact-checker" check /><b className="strong">Fact-checker</b><Tag small tone={art === 'yes' ? 'success' : 'warning'}>{art === 'yes' ? 'Approved' : art === 'no' ? 'Sent back' : 'Needs you'}</Tag></div><p>3 claims in “Bridge closures” are verified. Approve to mark them in the draft.</p><div className="row"><Button onClick={() => setArt('no')}>Deny</Button><Button variant="primary" icon="check" onClick={() => setArt('yes')}>Approve</Button></div></div>
        </div>
        <p className="art-line serif">Less busywork. More reporting.</p>
      </aside>
    </div>
  )
}

const deskList: [string, Tone][] = [['Metro', 'accent'], ['Investigations', 'agent'], ['Climate', 'success'], ['Politics', 'warning'], ['Sports', 'neutral'], ['Opinion', 'neutral']]
export function Onboarding() {
  const navigate = useNavigate()
  const { toast, notConnected } = useApp()
  const invite = useInvite()
  const [step, setStep] = useState(1)
  const [site, setSite] = useState('northbeam.news')
  const [name, setName] = useState('Northbeam Gazette')
  const [editing, setEditing] = useState(false)
  const [desks, setDesks] = useState(['Metro', 'Investigations', 'Climate', 'Politics'])
  const [on, setOn] = useState({ style: true, agent: true })
  const [emails, setEmails] = useState('')
  const [error, setError] = useState('')
  const known = site.trim().replace(/^https?:\/\/(www\.)?|\/$/g, '') === 'northbeam.news'
  const next = () => {
    if (step === 1) return setStep(2)
    if (emails.trim()) { const err = invite(emails, 'Reporter'); if (err) return setError(err) }
    toast('Your newsroom is ready'); navigate('/home')
  }
  const state = (i: number) => (i < step ? 'done' : i === step ? 'current' : '')
  return (
    <div className="onb"><header><Brand /><Button variant="ghost" onClick={() => notConnected('The help desk')}>Need help?</Button></header><form onSubmit={(e) => { e.preventDefault(); next() }}>
      <ol className="stepper small">{['Account', 'Newsroom', 'Invite team'].map((s, i) => <li key={s} className={state(i)} aria-current={i === step ? 'step' : undefined}><span>{i < step ? <Icon name="check" size={11} /> : i + 1}</span>{s}</li>)}</ol>
      {step === 1 ? <>
        <h1 className="title">Set up your newsroom</h1><p className="t2" style={{ padding: '4px 0 24px' }}>We read your public site to fill this in. Check it, change anything, and continue.</p>
        <div className="onb-card">
          <label className="label" htmlFor="site">Your newsroom’s website</label>
          <div className="field" style={{ height: 44, borderColor: 'var(--blue)' }}><Icon name="globe" size={14} /><input id="site" value={site} onChange={(e) => setSite(e.target.value)} />{known && <Tag tone="success"><Icon name="check" size={12} />Found it</Tag>}</div>
          <div className="found"><img src="/img/h-b54be53b.jpg" alt="" width={36} height={36} /><div className="stack2 grow">{editing ? <input className="name-in" aria-label="Newsroom name" autoFocus value={name} onChange={(e) => setName(e.target.value)} onBlur={() => setEditing(false)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); setEditing(false) } }} /> : <b className="strong">{name || 'Untitled newsroom'}</b>}<span className="small t3">{known ? 'Regional news · about 40 people · English' : 'We couldn’t read this site. Fill it in yourself.'}</span></div><button type="button" className="link" onClick={() => setEditing(!editing)}>{editing ? 'Done' : 'Edit'}</button></div>
          <span className="label" style={{ marginTop: 24 }}>Desks we found</span>
          <div className="toolbar" style={{ gap: 8, paddingBottom: 24 }}>{deskList.map(([d, tone]) => { const has = desks.includes(d); return <button key={d} type="button" className={`chip desk${has ? ` in tone-${tone === 'neutral' ? 'accent' : tone}` : ''}`} aria-pressed={has} onClick={() => setDesks(has ? desks.filter((x) => x !== d) : [...desks, d])}><Icon name={has ? 'check' : 'plus'} size={12} />{d}</button> })}</div>
          <div className="onb-rows"><SettingRow title="Use your style guide" hint="We found AP style plus 2 pages of house rules."><Toggle label="Use your style guide" on={on.style} onChange={(v) => setOn({ ...on, style: v })} /></SettingRow><SettingRow title="Start with the Fact-checker agent" hint="Suggest-only. It never publishes or contacts anyone."><Toggle label="Start with the Fact-checker agent" on={on.agent} onChange={(v) => setOn({ ...on, agent: v })} /></SettingRow></div>
        </div>
      </> : <>
        <h1 className="title">Invite your team</h1><p className="t2" style={{ padding: '4px 0 24px' }}>Byline works best when an editor can sign off. You can also do this later.</p>
        <div className="onb-card"><Field label="Email addresses" icon="mail" autoFocus value={emails} onChange={(e) => { setEmails(e.target.value); setError('') }} placeholder="name@northbeam.news, separated by commas" aria-invalid={!!error} />{error && <p className="small c-danger" role="alert" style={{ paddingTop: 8 }}>{error}</p>}<p className="small t3" style={{ paddingTop: 10 }}>They’ll join as reporters. Change roles any time in Settings.</p></div>
      </>}
      <div className="row" style={{ paddingTop: 24 }}><Button variant="ghost" onClick={() => (step === 1 ? navigate('/signin') : setStep(1))}>Back</Button><span className="grow" /><span className="small t3 hide-sm">You can change this later in Settings</span><Button type="submit" variant="primary" disabled={step === 1 && (!name.trim() || !desks.length)}>{step === 1 ? 'Continue' : emails.trim() ? 'Invite and finish' : 'Skip and finish'}</Button></div>
    </form></div>
  )
}
