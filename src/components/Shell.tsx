import { useEffect, useState, type FormEvent } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { agentGradients, agentNames, desks } from '../data'
import { useApp, useWaiting } from '../store'
import { Button, Dialog, Field, Icon, IconButton, Menu, Select } from './ui'

export const AgentTile = ({ id, check, size = 18 }: { id: string; check?: boolean; size?: number }) => (
  <span className="agent-tile" style={{ width: size, height: size, background: `linear-gradient(180deg,#ffffff59,#fff0 55%),linear-gradient(135deg,${agentGradients[id] ?? agentGradients['port-watch']})` }}>{check && <Icon name="check" size={11} />}</span>
)

function PromoCard({ onClose }: { onClose: () => void }) {
  const mark = <img src="/img/mark.svg" alt="" width={11} height={11} />
  return (
    <section className="promo" aria-label="New in Byline">
      <div className="row"><span className="promo-new">New</span><span className="grow" /><IconButton icon="x" size={14} label="Dismiss" className="sm" onClick={onClose} /></div>
      <Link to="/settings/integrations" className="small strong">Claim checks in Slack and Docs</Link>
      <div className="promo-art" aria-hidden="true">
        <img src="/img/landscape.svg" alt="" className="promo-land" />
        <div className="mini">
          <div className="mini-bar"><i /><i /><i /><span>#metro-desk</span></div>
          <div className="mini-msg"><b className="avatar">JO</b><p><strong>Jun Ortiz</strong> <em>3:10 PM</em><br />Is the bridge number solid? We go to print at 6.</p></div>
          <div className="mini-msg">{mark}<p><strong>Fact-checker</strong> <em>AI</em> <em>3:10 PM</em><br />DOT says 31,500, not 40,000. I flagged it in @Maya’s draft.</p></div>
        </div>
      </div>
    </section>
  )
}

function Sidebar({ onHide }: { onHide: () => void }) {
  const { monitors, setModal, notConnected } = useApp()
  const waiting = useWaiting()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [promo, setPromo] = useState(true)
  const changed = monitors.filter((m) => !m.paused && m.fresh > 0).length
  const nav: [string, string, string, number?][] = [['/stories', 'Stories', 'story'], ['/agents', 'Agents', 'bot'], ['/monitors', 'Monitors', 'radar', changed], ['/planning', 'Planning', 'calendar'], ['/vault', 'Source vault', 'lock']]
  return (
    <aside className="sidebar" aria-label="Workspace">
      <div className="ws">
        <Menu className="ws-btn" label="Switch workspace" heading="Workspaces" items={[{ label: 'Northbeam Gazette', checked: true, onSelect: () => {} }, { label: 'Add a workspace', icon: 'plus', onSelect: () => navigate('/onboarding') }]}>
          <img src="/img/mark.svg" alt="" width={22} height={22} /><span className="grow strong trunc">Northbeam Gazette</span><Icon name="chevrons-up-down" size={14} />
        </Menu>
        <IconButton icon="panel" label="Hide sidebar" className="sm" onClick={onHide} />
      </div>
      <nav aria-label="Main">
        <div className="quick">
          <NavLink to="/home"><Icon name="home" />Home</NavLink>
          <NavLink to="/inbox"><Icon name="inbox" />Inbox{waiting > 0 && <span className="badge">{waiting}</span>}</NavLink>
        </div>
        <button type="button" className="nav-row" onClick={() => setModal('story')} style={{ color: 'var(--text)' }}><Icon name="plus" />New story</button>
        <div className="nav-group">
          {nav.map(([to, label, icon, count]) => (
            <Link key={to} to={to} className={`nav-row${pathname.startsWith(to) || (to === '/stories' && pathname === '/interview') ? ' active' : ''}`} aria-current={pathname.startsWith(to) ? 'page' : undefined}><Icon name={icon} /><span className="grow">{label}</span>{!!count && <span className="nav-count">{count}</span>}</Link>
          ))}
          <button type="button" className="nav-row" style={{ color: 'var(--text)' }} onClick={() => notConnected('Slack')}><img src="/img/slack.svg" alt="" width={16} height={16} /><span className="grow">On Slack</span><Icon name="arrow-up-right" size={14} /></button>
        </div>
        <div className="nav-head"><span className="small">Agents</span><IconButton icon="plus" size={14} label="New agent" className="sm" onClick={() => notConnected('Creating agents')} /></div>
        {Object.entries(agentNames).map(([id, name]) => <Link key={id} to={`/agents/${id}`} className="nav-row" style={{ color: 'var(--text)' }}><AgentTile id={id} />{name}</Link>)}
      </nav>
      <span className="grow" />
      {promo && <PromoCard onClose={() => setPromo(false)} />}
      <Link to="/settings/integrations" className="nav-row connect" style={{ color: 'var(--text)' }}><Icon name="link" /><span className="grow">Connect apps</span>{['drive', 'slack', 'figma', 'github'].map((l) => <img key={l} src={`/img/${l}.svg`} alt="" width={11} height={11} />)}</Link>
    </aside>
  )
}

const modes = [['Ask', '/home'], ['Draft', '/stories/MET-142?tab=draft'], ['Check', '/agents/fact-checker'], ['Research', '/monitors']]
function modeFor(path: string) {
  if (/^\/stories\/./.test(path)) return 'Draft'
  if (path.startsWith('/agents')) return 'Check'
  if (/^\/(interview|monitors|vault)/.test(path)) return 'Research'
  return 'Ask'
}
function TopBar({ hidden, onShow }: { hidden: boolean; onShow: () => void }) {
  const { setModal, stories } = useApp()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const go = (label: string, to: string, icon?: string) => ({ label, icon, onSelect: () => navigate(to) })
  return (
    <header className="topbar">
      <IconButton icon="panel" label="Show sidebar" className={`show-side${hidden ? ' forced' : ''}`} onClick={onShow} />
      <nav className="modes" aria-label="Mode">{modes.map(([m, to]) => <Link key={m} to={to} className={modeFor(pathname) === m ? 'on' : ''} aria-current={modeFor(pathname) === m ? 'true' : undefined}>{m}</Link>)}</nav>
      <button type="button" className="search" onClick={() => setModal('search')}><Icon name="search" size={14} /><span className="grow trunc">Search stories, sources, people</span><kbd>{/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘K' : 'Ctrl K'}</kbd></button>
      <div className="row top-right">
        <Menu className="icon-btn" label="Recent" heading="Recent" align="end" items={stories.slice(0, 5).map((s) => go(s.title.length > 40 ? `${s.title.slice(0, 40)}…` : s.title, `/stories/${s.id}`, 'story'))}><Icon name="clock" /></Menu>
        <Menu className="icon-btn" label="Notifications" heading="Notifications" align="end" items={[go('Fact-checker needs your approval', '/stories/MET-142', 'approval'), go('Port authority changed its filing', '/monitors', 'radar'), go('Transcript ready: Lena Park', '/interview', 'mic')]}><Icon name="bell" /></Menu>
        <Button className="invite" onClick={() => setModal('invite')}>Invite</Button>
        <Menu label="Your account" align="end" heading="maya@northbeam.news" items={[go('Settings', '/settings/general', 'settings'), go('Billing', '/settings/billing', 'card'), go('Sign out', '/signin', 'arrow-up-right')]}><img src="/img/h-91c33bc9.jpg" alt="" className="avatar" style={{ width: 28, height: 28 }} /></Menu>
      </div>
    </header>
  )
}

function SearchDialog({ onClose }: { onClose: () => void }) {
  const { stories, sources, monitors, members } = useApp()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  const all = [
    ...stories.map((s) => ({ label: s.title, hint: s.id, icon: 'story', to: `/stories/${s.id}` })),
    ...sources.map((s) => ({ label: s.name, hint: s.beat, icon: 'lock', to: `/vault?source=${s.id}` })),
    ...monitors.map((m) => ({ label: m.name, hint: 'Monitor', icon: 'radar', to: `/monitors?id=${m.id}` })),
    ...members.filter((m) => !m.pending).map((m) => ({ label: m.name, hint: m.role, icon: 'users', to: '/settings/members' })),
    ...Object.entries(agentNames).map(([id, n]) => ({ label: n, hint: 'Agent', icon: 'bot', to: `/agents/${id}` })),
  ]
  const hits = all.filter((x) => `${x.label} ${x.hint}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 8)
  const open = (to: string) => { onClose(); navigate(to) }
  return (
    <Dialog title="Search" onClose={onClose} width={560}>
      <form onSubmit={(e) => { e.preventDefault(); if (hits[at]) open(hits[at].to) }}>
        <div className="field"><Icon name="search" size={14} />
          <input autoFocus role="combobox" aria-expanded="true" aria-controls="hits" aria-activedescendant={hits[at] ? `hit-${at}` : undefined} aria-label="Search stories, sources, people" placeholder="Search stories, sources, people" value={q}
            onChange={(e) => { setQ(e.target.value); setAt(0) }}
            onKeyDown={(e) => { const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (d && hits.length) { e.preventDefault(); setAt((at + d + hits.length) % hits.length) } }} />
        </div>
      </form>
      <ul id="hits" role="listbox" className="hits" aria-label="Results">
        {hits.map((h, i) => <li key={h.to + h.label} id={`hit-${i}`} role="option" aria-selected={i === at} onMouseEnter={() => setAt(i)} onClick={() => open(h.to)}><Icon name={h.icon} size={14} /><span className="grow trunc">{h.label}</span><span className="small t3">{h.hint}</span></li>)}
        {!hits.length && <li className="t3 no-hit">Nothing matches “{q}”.</li>}
      </ul>
    </Dialog>
  )
}

function NewStoryDialog({ onClose }: { onClose: () => void }) {
  const { addStory, toast } = useApp()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [desk, setDesk] = useState('Metro')
  const submit = (e: FormEvent) => { e.preventDefault(); const s = addStory(title.trim(), desk); onClose(); navigate(`/stories/${s.id}`); toast('Story created') }
  return (
    <Dialog title="New story" onClose={onClose}>
      <form className="col" style={{ gap: 14 }} onSubmit={submit}>
        <Field label="Working headline" autoFocus required maxLength={140} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What’s the story?" />
        <div><span className="label">Desk</span><Select label="Desk" value={desk} options={desks} onChange={setDesk} /></div>
        <div className="dialog-foot"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit" disabled={!title.trim()}>Create story</Button></div>
      </form>
    </Dialog>
  )
}

export function useInvite() {
  const { setMembers, toast } = useApp()
  return (raw: string, role: string) => {
    const emails = [...new Set(raw.split(/[\s,;]+/).filter(Boolean))]
    const bad = emails.find((e) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))
    if (!emails.length) return 'Enter at least one email address.'
    if (bad) return `“${bad}” isn’t a full email address.`
    setMembers((all) => [...all, ...emails.map((email) => ({ who: email.slice(0, 2).toUpperCase(), name: email, email: 'Invited by Maya Kovač', role, desks: ['All desks'], last: 'Just now', pending: true }))])
    toast(`${emails.length} ${emails.length === 1 ? 'person' : 'people'} added to pending`)
    return ''
  }
}
function InviteDialog({ onClose }: { onClose: () => void }) {
  const invite = useInvite()
  const [emails, setEmails] = useState('')
  const [role, setRole] = useState('Reporter')
  const [error, setError] = useState('')
  return (
    <Dialog title="Invite your team" onClose={onClose}>
      <form className="col" style={{ gap: 14 }} onSubmit={(e) => { e.preventDefault(); const err = invite(emails, role); setError(err); if (!err) onClose() }}>
        <Field label="Email addresses" icon="mail" autoFocus value={emails} onChange={(e) => { setEmails(e.target.value); setError('') }} placeholder="name@northbeam.news, separated by commas" aria-invalid={!!error} />
        {error && <p className="small c-danger" role="alert">{error}</p>}
        <div><span className="label">Role</span><Select label="Role" value={role} options={['Editor', 'Reporter', 'Viewer']} onChange={setRole} /></div>
        <div className="dialog-foot"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit">Send invites</Button></div>
      </form>
    </Dialog>
  )
}

export default function Shell() {
  const { modal, setModal } = useApp()
  const { pathname } = useLocation()
  const [hidden, setHidden] = useState(false)
  const [drawer, setDrawer] = useState(false)
  useEffect(() => setDrawer(false), [pathname])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setModal('search') }
      if (e.key === 'Escape') setDrawer(false)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [setModal])
  const close = () => setModal(null)
  return (
    <div className={`app${hidden ? ' side-hidden' : ''}${drawer ? ' drawer' : ''}`}>
      <Sidebar onHide={() => { setHidden(true); setDrawer(false) }} />
      <div className="scrim" onClick={() => setDrawer(false)} />
      <main className="main">
        <TopBar hidden={hidden} onShow={() => { setHidden(false); setDrawer(true) }} />
        <div className="content"><Outlet /></div>
      </main>
      {modal === 'search' && <SearchDialog onClose={close} />}
      {modal === 'story' && <NewStoryDialog onClose={close} />}
      {modal === 'invite' && <InviteDialog onClose={close} />}
    </div>
  )
}
