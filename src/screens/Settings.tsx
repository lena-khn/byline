import { useState } from 'react'
import { Navigate, NavLink, useParams } from 'react-router-dom'
import Halftone from '../components/Halftone'
import { useInvite } from '../components/Shell'
import { Avatar, Button, Dialog, Empty, Field, Icon, IconTile, Menu, SearchField, Select, SettingRow, Tabs, Tag, Toggle, type Tone } from '../components/ui'
import { deskTone } from '../data'
import { useApp } from '../store'

const nav: [string, [string, string, string][]][] = [['Workspace', [['general', 'General', 'settings'], ['members', 'Members', 'users'], ['billing', 'Billing', 'card']]], ['Trust & safety', [['security', 'Security', 'shield'], ['audit', 'Audit log', 'list'], ['integrations', 'Integrations', 'link']]]]
const names: Record<string, string> = Object.fromEntries(nav.flatMap(([, l]) => l.map(([id, n]) => [id, n])))

export default function Settings() {
  const { section = 'general' } = useParams()
  if (!names[section]) return <Navigate to="/settings/general" replace />
  const body = { general: <General />, members: <Members />, billing: <Billing />, security: <Security />, audit: <Audit />, integrations: <Integrations /> }[section]
  return (
    <div className="split">
      <nav className="pane set-nav" aria-label="Settings"><div className="bar"><Icon name="settings" /><span className="strong">Settings</span></div>
        <div>{nav.map(([group, items]) => [<span key={group} className="small t3">{group}</span>, ...items.map(([id, label, icon]) => <NavLink key={id} to={`/settings/${id}`}><Icon name={icon} />{label}</NavLink>)])}</div></nav>
      <section className="pane grow"><div className="bar"><div className="crumbs"><span>Settings</span><i>/</i><span>{names[section]}</span></div></div><div className="set-body">{body}</div></section>
    </div>
  )
}
const Head = ({ title, children }: { title: string; children: string }) => <><h1 className="title">{title}</h1><p className="t2" style={{ paddingTop: 4, maxWidth: 640 }}>{children}</p></>

function General() {
  const { toast } = useApp()
  const [name, setName] = useState('Northbeam Gazette')
  const [saved, setSaved] = useState(name)
  const [style, setStyle] = useState('AP style + house rules')
  const [brief, setBrief] = useState(true)
  return <><Head title="General">The basics for your newsroom.</Head>
    <form style={{ maxWidth: 420, padding: '24px 0' }} onSubmit={(e) => { e.preventDefault(); setSaved(name); toast('Name saved for this session') }}><Field label="Newsroom name" value={name} onChange={(e) => setName(e.target.value)} /><Button type="submit" variant="primary" style={{ marginTop: 12 }} disabled={!name.trim() || name === saved}>Save</Button></form>
    <div className="card"><SettingRow title="Style guide" hint="Agents follow this when they write"><Select label="Style guide" value={style} options={['AP style + house rules', 'AP style', 'Chicago style']} onChange={setStyle} /></SettingRow><SettingRow title="Morning brief" hint="Every weekday at 7:30 am"><Toggle label="Morning brief" on={brief} onChange={setBrief} /></SettingRow></div></>
}
function Security() {
  const [on, setOn] = useState({ two: true, ip: false, train: true })
  const { plan } = useApp()
  return <><Head title="Security">Who can get in, and what happens to your reporting.</Head><div className="card" style={{ marginTop: 24 }}>
    <SettingRow title="Two-step sign-in" hint="Required for owners and editors"><Toggle label="Two-step sign-in" on={on.two} onChange={(v) => setOn({ ...on, two: v })} /></SettingRow>
    <SettingRow title="Office network only" hint="Block sign-ins from anywhere else"><Toggle label="Office network only" on={on.ip} onChange={(v) => setOn({ ...on, ip: v })} /></SettingRow>
    <SettingRow title="Keep our work out of training" hint="Always on, for every plan"><Toggle label="Keep our work out of training" on disabled onChange={() => {}} /></SettingRow>
    <SettingRow title="Single sign-on" hint="Use your newsroom’s own login">{plan === 'Newsroom' ? <Tag tone="success">Included</Tag> : <Tag>Newsroom plan</Tag>}</SettingRow></div></>
}
function Integrations() {
  const { notConnected } = useApp()
  const apps: [string, string, string][] = [['slack', 'Slack', 'Claim checks and alerts in your channels'], ['drive', 'Google Drive', 'Check drafts and read shared documents'], ['figma', 'Figma', 'Attach graphics to stories'], ['github', 'GitHub', 'Link data and interactive projects']]
  return <><Head title="Integrations">Bring Byline into the tools your desk already uses.</Head><div className="card" style={{ marginTop: 24 }}>{apps.map(([id, n, hint]) => <div key={id} className="setting-row"><img src={`/img/${id}.svg`} alt="" width={18} height={18} /><span className="stack2 grow"><span className="strong">{n}</span><span className="small t3">{hint}</span></span><Button onClick={() => notConnected(n)}>Connect</Button></div>)}</div></>
}

function Members() {
  const { members, setMembers, toast } = useApp()
  const invite = useInvite()
  const [emails, setEmails] = useState('')
  const [role, setRole] = useState('Reporter')
  const [error, setError] = useState('')
  const [tab, setTab] = useState<'members' | 'pending'>('members')
  const [q, setQ] = useState('')
  const rows = members.filter((m) => !!m.pending === (tab === 'pending') && `${m.name} ${m.email}`.toLowerCase().includes(q.toLowerCase()))
  const remove = (email: string, name: string) => { const before = members; setMembers(members.filter((m) => !(m.email === email && m.name === name))); toast(`${name} removed`, { action: { label: 'Undo', run: () => setMembers(before) } }) }
  return <><Head title="Members">Invite people and choose what they can do. Agents follow the same roles.</Head>
    <form className="invite-bar" onSubmit={(e) => { e.preventDefault(); const err = invite(emails, role); setError(err); if (!err) { setEmails(''); setTab('pending') } }}><div className="field"><Icon name="mail" size={14} /><input aria-label="Email addresses" aria-invalid={!!error} placeholder="name@northbeam.news, separated by commas" value={emails} onChange={(e) => { setEmails(e.target.value); setError('') }} /></div><Select label="Role" value={role} options={['Editor', 'Reporter', 'Viewer']} onChange={setRole} /><Button type="submit" variant="primary">Send invites</Button></form>
    {error && <p className="small c-danger" role="alert" style={{ paddingTop: 8 }}>{error}</p>}
    <div className="toolbar" style={{ padding: '16px 0 8px' }}><Tabs label="People" value={tab} onChange={setTab} tabs={[{ id: 'members', label: 'Members', count: members.filter((m) => !m.pending).length }, { id: 'pending', label: 'Pending', count: members.filter((m) => m.pending).length }]} /><span className="grow" /><div style={{ width: 180 }}><SearchField value={q} onChange={setQ} placeholder="Search people" /></div></div>
    <div className="scroll-x"><div className="mem head"><span>Name</span><span>Role</span><span>Desks</span><span>{tab === 'pending' ? 'Sent' : 'Last active'}</span><span /></div>
      {rows.map((m) => <div key={m.name + m.email} className="mem"><span className="row" style={{ gap: 10 }}><Avatar who={m.who} /><span className="stack2"><span className="strong trunc">{m.name}</span><span className="small t3 trunc">{m.email}</span></span></span><span>{m.role === 'Owner' ? <span className="t2">Owner</span> : <Select label={`Role for ${m.name}`} value={m.role} options={['Editor', 'Reporter', 'Viewer']} onChange={(r) => { setMembers(members.map((x) => (x === m ? { ...x, role: r } : x))); toast(`${m.name} is now ${r === 'Editor' ? 'an editor' : `a ${r.toLowerCase()}`}`) }} />}</span><span className="row" style={{ gap: 4 }}>{m.desks.map((d) => <Tag key={d} tone={deskTone[d]}>{d}</Tag>)}</span><span className="small t3">{m.last.replace('Sent ', '')}</span>{m.role === 'Owner' ? <span /> : <Menu className="icon-btn sm" label={`More for ${m.name}`} align="end" items={[{ label: m.pending ? 'Cancel invite' : 'Remove from workspace', icon: 'x', onSelect: () => remove(m.email, m.name) }]}><Icon name="more" /></Menu>}</div>)}</div>
    {!rows.length && <Empty title={q ? 'Nobody matches that search' : 'No pending invites'} />}
    <p className="small t3 row" style={{ paddingTop: 16 }}><Icon name="shield" size={14} />Only owners and editors can approve agent actions or open the source vault.</p></>
}

const daily = [9, 13, 7, 16, 22, 19, 6, 4, 18, 26, 20, 23, 14, 7, 4, 30, 24, 21, 18, 22]
type PlanName = 'Freelance' | 'Desk' | 'Newsroom'
export const plans: { name: PlanName; price: number; unit: string; for: string; lines: string[]; more: string[] }[] = [
  { name: 'Freelance', price: 29, unit: 'a month, one reporter', for: 'For stringers and solo beats.', lines: ['2 agents', '500 AI credits'], more: ['Stories, inbox and claim checks', '2 agents', '500 AI credits'] },
  { name: 'Desk', price: 49, unit: 'a seat, monthly', for: 'For a desk that files every day.', lines: ['Source vault and approvals', '1,000 credits a seat'], more: ['Everything in Freelance', 'Source vault and approvals', '1,000 credits a seat'] },
  { name: 'Newsroom', price: 89, unit: 'a seat, monthly', for: 'For the whole building.', lines: ['SSO and audit export', 'Custom agents and workflows'], more: ['Everything in Desk', 'SSO and audit export', 'Custom agents and workflows'] },
]
function Billing() {
  const { plan, setPlan, setModal, toast, notConnected } = useApp()
  const [next, setNext] = useState<PlanName | null>(null)
  const cur = plans.find((p) => p.name === plan)!
  const total = (p: (typeof plans)[0]) => (p.name === 'Freelance' ? p.price : p.price * 8)
  const target = plans.find((p) => p.name === next)
  return <><Head title="Billing">Your plan, usage and invoices.</Head>
    <div className="card row plan-card" style={{ padding: 20, margin: '24px 0', gap: 16 }}><div className="stack2 grow" style={{ gap: 4 }}><span className="row"><b className="heading">{plan} plan</b><Tag tone="accent">Current</Tag></span><span className="t2">{plan === 'Freelance' ? '$29 each month · 1 reporter' : `$${cur.price} per seat each month · 8 seats`} · renews Jan 1, 2027 for ${total(cur)}</span></div><Button variant="ghost" icon="card" onClick={() => notConnected('Payment')}>Payment method</Button><Button variant="primary" onClick={() => document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' })}>Change plan</Button></div>
    <h2 className="heading">Usage</h2><p className="small t3" style={{ padding: '4px 0 12px' }}>This cycle, Dec 1 to Jan 1.</p>
    <div className="usage">
      <div><div className="row small"><span className="t3 grow">AI credits</span><button type="button" className="link accent" onClick={() => notConnected('Payment')}>Top up</button></div><p className="row" style={{ alignItems: 'baseline', gap: 6, padding: '6px 0 12px' }}><span className="big">640</span><span className="small t3">of 1,000 · 12 days left</span></p><div className="bars" role="img" aria-label="Credits used each day. The peak was December 16.">{Array.from({ length: 31 }, (_, i) => <i key={i} title={daily[i] ? `Dec ${i + 1}` : undefined} className={i === 19 ? 'now-bar' : i > 19 ? 'next' : ''} style={{ height: daily[i] ?? 2 }} />)}</div><div className="row" style={{ paddingTop: 6 }}><span className="mono t3 grow">Dec 1</span><span className="small t3">Peak Dec 16, port story</span></div></div>
      <div><div className="row small"><span className="t3 grow">Seats</span><button type="button" className="link accent" onClick={() => setModal('invite')}>Invite</button></div><p className="row" style={{ alignItems: 'baseline', gap: 6, padding: '6px 0 12px' }}><span className="big">8</span><span className="small t3">of 10 seats</span></p><div className="seats" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} className={i > 7 ? 'free' : i > 5 ? 'ed' : ''} />)}</div><span className="small t3">6 reporters, 2 editors, 2 open</span></div>
      <div><div className="row small"><span className="t3 grow">Source vault</span><span className="c-success">Encrypted</span></div><p className="row" style={{ alignItems: 'baseline', gap: 6, padding: '6px 0 12px' }}><span className="big">12</span><span className="small t3">of 50 GB</span></p><div className="store" aria-hidden="true"><i style={{ width: '12.8%', background: 'var(--text)' }} /><i style={{ width: '8.2%', background: 'var(--agent)' }} /><i style={{ width: '3%', background: 'var(--warning)' }} /></div><div className="row small t3" style={{ gap: 10, paddingTop: 6, flexWrap: 'wrap' }}>{([['Docs 6.4', 'var(--text)'], ['Audio 4.1', 'var(--agent)'], ['Photos 1.5', 'var(--warning)']] as const).map(([t, c]) => <span key={t} className="row" style={{ gap: 5 }}><i style={{ width: 6, height: 6, borderRadius: 1, background: c }} />{t}</span>)}</div></div>
    </div>
    <h2 className="heading" id="plans" style={{ padding: '24px 0 12px' }}>Plans</h2>
    <div className="rate"><Halftone width={886} height={44} /><div className="plans">{plans.map((p) => <div key={p.name} className={`plan${p.name === plan ? ' cur' : ''}`}><div className="row"><h3>{p.name}</h3>{p.name === plan && <Tag tone="success">Current</Tag>}</div><p className="row" style={{ alignItems: 'baseline', padding: '8px 0 10px' }}><span className="price">${p.price}</span><span className="small t3">{p.unit}</span></p><hr className="hr" /><ul>{p.lines.map((l) => <li key={l}>{l}</li>)}</ul>{p.name === plan ? <p className="small t3 foot" style={{ paddingBottom: 8 }}>Your plan · renews Jan 1</p> : <Button variant={p.price > cur.price ? 'primary' : 'ghost'} onClick={() => setNext(p.name)}>{p.price > cur.price ? `Upgrade · $${total(p)}/mo` : `Switch to ${p.name}`}</Button>}</div>)}</div></div>
    <h2 className="heading" style={{ padding: '24px 0 4px' }}>Invoices</h2>{['Dec 1, 2026', 'Nov 1, 2026'].map((d) => <div key={d} className="inv"><Icon name="file" size={14} /><span className="grow">{d}</span><span>$392.00</span><Tag tone="success">Paid</Tag><button type="button" className="link accent" onClick={() => notConnected('Invoice download')}>Download</button></div>)}
    {target && <Dialog title={`${target.price > cur.price ? 'Upgrade' : 'Switch'} to ${target.name}?`} onClose={() => setNext(null)}><p className="t2">From January 1 you’d pay ${total(target)} a month{target.name === 'Freelance' ? ' for one reporter. The other 7 seats would lose access.' : ' for 8 seats.'} Payment isn’t connected in this build, so nothing is charged.</p><div className="dialog-foot"><Button variant="ghost" onClick={() => setNext(null)}>Keep {plan}</Button><Button variant="primary" onClick={() => { const before = plan; setPlan(target.name); setNext(null); toast(`You’re on the ${target.name} plan`, { action: { label: 'Undo', run: () => setPlan(before) } }) }}>{target.price > cur.price ? 'Upgrade' : 'Switch plan'}</Button></div></Dialog>}
  </>
}

type Log = { who: string; name: string; did: string; what: string; hash: string; at: string; day: 'Today' | 'Yesterday' | 'Dec 14'; agent?: boolean }
const logs: Log[] = [
  { who: 'MK', name: 'Maya Kovač', did: 'approved 3 claims on', what: 'Bridge closures', hash: 'a91f…c2e0', at: '11:42', day: 'Today' },
  { who: '', name: 'Fact-checker', did: 'marked 3 claims verified on', what: 'Bridge closures', hash: '7d03…19ab', at: '11:42', day: 'Today', agent: true },
  { who: 'JO', name: 'Jun Ortiz', did: 'opened source', what: 'Harbor', hash: 'e4c1…8f72', at: '10:58', day: 'Today' },
  { who: '', name: 'Port watch', did: 'drafted an alert for', what: 'Port authority watch', hash: '02bb…d415', at: '10:31', day: 'Today', agent: true },
  { who: 'SL', name: 'Sofia Lind', did: 'changed autonomy for', what: 'Transcriber', hash: '9f6e…3a01', at: '09:12', day: 'Today' },
  { who: 'DT', name: 'Dana Tran', did: 'exported research notes from', what: 'Water contracts', hash: 'c38a…77de', at: '17:20', day: 'Yesterday' },
  { who: 'MK', name: 'Maya Kovač', did: 'invited', what: 'ravi@northbeam.news', hash: '5be2…0c94', at: '15:04', day: 'Yesterday' },
  { who: 'EB', name: 'Elena Brook', did: 'viewed', what: 'Heat records', hash: '1a7c…e930', at: '12:16', day: 'Dec 14' },
]
function Audit() {
  const { toast } = useApp()
  const [who, setWho] = useState('Everyone')
  const [kind, setKind] = useState('People and agents')
  const [span, setSpan] = useState('Last 7 days')
  const [q, setQ] = useState('')
  const [verify, setVerify] = useState<'idle' | 'busy' | 'now'>('idle')
  const rows = logs.filter((l) => (who === 'Everyone' || l.name === who) && (kind === 'People and agents' || (kind === 'Agents only') === !!l.agent) && (span === 'Last 7 days' || l.day === 'Today') && `${l.name} ${l.did} ${l.what} ${l.hash}`.toLowerCase().includes(q.toLowerCase()))
  const save = () => {
    const csv = [['Day', 'Time', 'Who', 'Action', 'Item', 'Hash'], ...rows.map((l) => [l.day, l.at, l.name, l.did, l.what, l.hash])].map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' }))
    Object.assign(document.createElement('a'), { href: url, download: 'byline-audit-log.csv' }).click(); URL.revokeObjectURL(url); toast(`${rows.length} events exported`)
  }
  const pick = (value: string, options: string[], set: (v: string) => void, icon: string, label: string) => <Menu className={`chip${value !== options[0] ? ' on' : ''}`} label={label} items={options.map((o) => ({ label: o, checked: o === value, onSelect: () => set(o) }))}><Icon name={icon} size={14} />{value}<Icon name="chevron-down" size={12} /></Menu>
  return <><div className="row" style={{ alignItems: 'flex-start' }}><div className="grow"><Head title="Audit log">Every action by people and agents, in order. Entries are chained, so nothing can be changed or removed.</Head></div><Button icon="external" disabled={!rows.length} onClick={save}>Export</Button></div>
    <div className="integrity"><span className="ok-dot"><Icon name={verify === 'busy' ? 'loader' : 'check'} size={12} className={verify === 'busy' ? 'spin' : ''} /></span><div className="stack2 grow"><b className="strong" style={{ color: 'var(--success)' }}>{verify === 'busy' ? 'Checking the chain…' : 'Chain verified'}</b><span className="small t2">12,408 events · last checked {verify === 'now' ? 'just now' : '2 min ago'}</span></div><Button icon="refresh" disabled={verify === 'busy'} onClick={() => { setVerify('busy'); setTimeout(() => setVerify('now'), 1000) }}>Verify now</Button></div>
    <div className="toolbar">{pick(who, ['Everyone', ...new Set(logs.map((l) => l.name))], setWho, 'users', 'Filter by person')}{pick(kind, ['People and agents', 'People only', 'Agents only'], setKind, 'bot', 'People or agents')}{pick(span, ['Last 7 days', 'Today'], setSpan, 'calendar', 'Time range')}<span className="grow" /><div style={{ width: 180 }}><SearchField value={q} onChange={setQ} placeholder="Search events" /></div></div>
    {(['Today', 'Yesterday', 'Dec 14'] as const).map((d) => { const list = rows.filter((l) => l.day === d); return list.length > 0 && <div key={d}><h2 className="small strong t3" style={{ padding: '16px 0 4px' }}>{d}</h2>{list.map((l) => <div key={l.hash} className="log">{l.agent ? <IconTile icon="bot" tone={'agent' as Tone} size={12} className="s22" /> : <Avatar who={l.who} />}<span><b className="strong">{l.name}</b> <span className="t2">{l.did}</span></span><Tag small>{l.what}</Tag><span className="grow" /><span className="mono t3">{l.hash}</span><span className="small t3">{l.at}</span></div>)}</div> })}
    {!rows.length && <Empty title="No events match">Change a filter to see more.</Empty>}</>
}
