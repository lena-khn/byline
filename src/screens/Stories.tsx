import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Avatar, Button, Check, Empty, Icon, Menu, Tabs } from '../components/ui'
import { deskTone, desks, people, type Story } from '../data'
import { useApp } from '../store'

const dot = { High: 'danger', Medium: 'warning', Low: 'neutral' }

export default function Stories() {
  const { stories, setStories, setModal, toast } = useApp()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'active' | 'published' | 'archived'>('active')
  const [desk, setDesk] = useState('All desks')
  const [who, setWho] = useState('Anyone')
  const [chips, setChips] = useState(true)
  const [picked, setPicked] = useState<string[]>([])
  const inTab = (s: Story) => (tab === 'archived' ? s.archived : !s.archived && (tab === 'active' || s.status === 'Published'))
  const rows = stories.filter((s) => inTab(s) && (desk === 'All desks' || s.desk === desk) && (who === 'Anyone' || s.who === who))
  const sel = rows.filter((r) => picked.includes(r.id)).map((r) => r.id)
  const archive = (ids: string[], archived = true) => {
    setStories((all) => all.map((s) => (ids.includes(s.id) ? { ...s, archived } : s))); setPicked([])
    toast(`${ids.length === 1 ? 'Story' : `${ids.length} stories`} ${archived ? 'archived' : 'restored'}`, { action: { label: 'Undo', run: () => setStories((all) => all.map((s) => (ids.includes(s.id) ? { ...s, archived: !archived } : s))) } })
  }
  return (
    <>
      <div className="bar"><Icon name="story" /><h1 className="strong grow" style={{ fontSize: 14 }}>Stories</h1><Button variant="primary" icon="plus" onClick={() => setModal('story')}>New story</Button></div>
      <div className="toolbar" style={{ padding: '10px 16px' }}>
        <Menu className={`chip${desk !== 'All desks' ? ' on' : ''}`} label="Filter by desk" heading="Desk" items={['All desks', ...desks].map((d) => ({ label: d, checked: d === desk, onSelect: () => setDesk(d) }))}><Icon name="filter" size={14} />{desk === 'All desks' ? 'Filters' : `Desk is ${desk}`}</Menu>
        <Menu className="chip" label="Filter by assignee" items={['Anyone', ...Object.keys(people).filter((p) => p !== 'EB')].map((p) => ({ label: people[p] ?? p, checked: p === who, onSelect: () => setWho(p) }))}>Assignee <span className="t3">is</span> {who !== 'Anyone' && <Avatar who={who} size={20} />}<span style={{ color: 'var(--text)' }}>{people[who] ?? who}</span></Menu>
        <Menu className="chip" label="View options" items={[{ label: 'Show formats', checked: chips, onSelect: () => setChips(true) }, { label: 'Hide formats', checked: !chips, onSelect: () => setChips(false) }]}><Icon name="eye" size={14} />View options</Menu>
        {sel.length > 0 && <><span className="small t2" style={{ marginLeft: 8 }}>{sel.length} selected</span><button type="button" className="chip" onClick={() => archive(sel, tab !== 'archived')}>{tab === 'archived' ? 'Restore' : 'Archive'}</button></>}
        <span className="grow" />
        <Tabs label="Stories" value={tab} onChange={(t) => { setTab(t); setPicked([]) }} tabs={[{ id: 'active', label: 'Active', count: stories.filter((s) => !s.archived).length }, { id: 'published', label: 'Published' }, { id: 'archived', label: 'Archived' }]} />
      </div>
      <ul className="stories">
        {rows.map((s) => (
          <li key={s.id} className="story-row">
            <Check label={`Select ${s.title}`} checked={picked.includes(s.id)} onChange={(v) => setPicked((p) => (v ? [...p, s.id] : p.filter((x) => x !== s.id)))} />
            <span className={`tone-${dot[s.priority]}`} title={`${s.priority} priority`}><i className="dot" style={{ display: 'block', width: 6, height: 6 }} /></span>
            <span className="mono">{s.id}</span>
            <span className={`st ${s.status}`} role="img" aria-label={s.status} title={s.status} />
            <Link to={`/stories/${s.id}`} className="name trunc">{s.title}</Link>
            {chips && s.formats.map((f) => <span key={f} className="chip">{f}</span>)}
            <span className="meta"><i className={`dot sq tone-${deskTone[s.desk]}`} />{s.desk}<span className="t3">· {s.when}</span></span>
            <span title={people[s.who]}><Avatar who={s.who} /></span>
            <Menu className="icon-btn sm" label={`More for ${s.title}`} align="end" items={[{ label: 'Open', icon: 'story', onSelect: () => navigate(`/stories/${s.id}`) }, { label: s.archived ? 'Restore' : 'Archive', icon: 'file', onSelect: () => archive([s.id], !s.archived) }]}><Icon name="more" /></Menu>
          </li>
        ))}
      </ul>
      {!rows.length && <Empty title="No stories match" action={<Button onClick={() => { setDesk('All desks'); setWho('Anyone') }}>Clear filters</Button>}>Change the desk or assignee to see more.</Empty>}
    </>
  )
}
