import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar, Button, Check, Empty, Icon, Menu, Tabs, Tag, Toggle, type Tone } from '../components/ui'
import { desks, type InboxItem } from '../data'
import { useApp } from '../store'

type TabId = InboxItem['state'] | 'all'
const riskTone: Record<InboxItem['risk'], Tone> = { Low: 'success', Med: 'warning', High: 'danger' }

export default function Inbox() {
  const { inbox, setInbox, toast, setModal, setClaims, setApproved } = useApp()
  const [tab, setTab] = useState<TabId>('waiting')
  const [desk, setDesk] = useState('any')
  const [risk, setRisk] = useState('Any risk')
  const [dense, setDense] = useState(false)
  const [auto, setAuto] = useState(true)
  const [picked, setPicked] = useState<string[]>([])
  const count = (s: InboxItem['state']) => inbox.filter((i) => i.state === s).length
  const rows = inbox.filter((i) => (tab === 'all' || i.state === tab) && (desk === 'any' || i.desk === desk) && (risk === 'Any risk' || i.risk === risk))
  const sel = rows.filter((r) => picked.includes(r.id) && r.state === 'waiting')
  const selectable = rows.filter((r) => r.state === 'waiting')

  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open], [role=menu]')) setPicked([]) }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [])

  const approve = () => {
    const ids = sel.map((r) => r.id)
    const before = inbox
    const claims = ids.includes('waiting-1')
    setInbox((all) => all.map((i) => (ids.includes(i.id) ? { ...i, state: 'done', status: 'Done', dot: 'success' } : i)))
    if (claims) { setApproved(true); setClaims((all) => all.map((c) => (c.verdict === 'Supported' ? { ...c, verified: true } : c))) }
    setPicked([])
    toast(`${ids.length} ${ids.length === 1 ? 'item' : 'items'} approved`, { action: { label: 'Undo', run: () => {
      setInbox((all) => all.map((i) => (ids.includes(i.id) ? before.find((b) => b.id === i.id)! : i)))
      if (claims) { setApproved(false); setClaims((all) => all.map((c) => ({ ...c, verified: false }))) }
    } } })
  }
  const assign = (who: string, name: string) => { const ids = sel.map((r) => r.id); setInbox((all) => all.map((i) => (ids.includes(i.id) ? { ...i, owners: [who] } : i))); setPicked([]); toast(`Assigned to ${name}`) }

  return (
    <>
      <div className="bar" style={{ padding: '0 24px' }}>
        <h1 className="strong grow" style={{ fontSize: 14 }}>Inbox</h1>
        <span className="small t2">Auto-assign</span><Toggle dark on={auto} label="Auto-assign new items" onChange={(v) => { setAuto(v); toast(v ? 'New items will be assigned automatically' : 'Auto-assign is off') }} />
        <Button variant="primary" icon="plus" style={{ marginLeft: 6 }} onClick={() => setModal('story')}>New</Button>
      </div>
      <div className="inbox">
        <div className="toolbar">
          <Tabs label="Inbox" value={tab} onChange={(t) => { setTab(t); setPicked([]) }} tabs={[{ id: 'waiting', label: 'Waiting for you', count: count('waiting') }, { id: 'progress', label: 'In progress', count: count('progress') }, { id: 'done', label: 'Done today', count: count('done') }, { id: 'all', label: 'All' }]} />
          <span className="grow" />
          <Menu className={`chip${risk !== 'Any risk' ? ' on' : ''}`} label="Filter by risk" heading="Risk" items={['Any risk', 'Low', 'Med', 'High'].map((r) => ({ label: r, checked: r === risk, onSelect: () => setRisk(r) }))}><Icon name="filter" size={14} />{risk === 'Any risk' ? 'Filters' : `Risk is ${risk}`}</Menu>
          <Menu className={`chip${desk !== 'any' ? ' on' : ''}`} label="Filter by desk" align="end" items={['any', ...desks].map((d) => ({ label: d === 'any' ? 'Any desk' : d, checked: d === desk, onSelect: () => setDesk(d) }))}>Desk is {desk}</Menu>
          <Menu className="chip" label="View" align="end" items={[{ label: 'Comfortable', checked: !dense, onSelect: () => setDense(false) }, { label: 'Compact', checked: dense, onSelect: () => setDense(true) }]}><Icon name="list" size={14} />View</Menu>
        </div>
        <div className="scroll-x"><div className="tbl" role="table" aria-label="Inbox items">
          <div className="tbl-row head" role="row">
            <span role="columnheader">{selectable.length > 0 && <Check label="Select all" checked={sel.length === selectable.length} onChange={(v) => setPicked(v ? selectable.map((r) => r.id) : [])} />}</span>
            {['Task', 'Status', 'Agent', 'Risk', 'Owner', tab === 'done' ? 'Finished' : 'Waiting'].map((h) => <span key={h} role="columnheader">{h}</span>)}
          </div>
          {rows.map((r) => {
            const on = picked.includes(r.id) && r.state === 'waiting'
            return (
              <div key={r.id} role="row" className={`tbl-row item${on ? ' sel' : ''}`} style={dense ? { paddingBlock: 6 } : undefined}>
                <span role="cell">{r.state === 'waiting' && <Check label={`Select ${r.task}`} checked={on} onChange={(v) => setPicked((p) => (v ? [...p, r.id] : p.filter((x) => x !== r.id)))} />}</span>
                <span role="cell" className="stack2"><Link to={r.to} className="link-row trunc" style={{ width: 'fit-content', maxWidth: '100%' }}>{r.task}</Link><span className="small t3">{r.story}</span></span>
                <span role="cell" className={`row small t2 tone-${r.dot}`} style={{ gap: 6 }}><i className="dot" />{r.status}</span>
                <span role="cell"><Tag tone={r.agentTone} pill><Icon name="bot" size={12} />{r.agent}</Tag></span>
                <span role="cell"><Tag tone={riskTone[r.risk]}>{r.risk}</Tag></span>
                <span role="cell" className="avatars">{r.owners.map((o) => <Avatar key={o} who={o} />)}</span>
                <span role="cell" className="small t3">{r.waiting}</span>
              </div>
            )
          })}
          {!rows.length && <Empty title={tab === 'waiting' && desk === 'any' && risk === 'Any risk' ? 'You’re all caught up' : 'Nothing here with these filters'}>{tab === 'waiting' ? 'Agents will ping you when something needs a human.' : 'Try another desk or risk level.'}</Empty>}
        </div></div>
        {tab === 'waiting' && rows.length > 0 && <p className="small t3" style={{ padding: '20px 12px' }}>Everything else is handled. Agents will ping you when something needs a human.</p>}
      </div>
      {sel.length > 0 && (
        <div className="bulk" role="toolbar" aria-label="Selected items">
          <span className="strong" style={{ marginRight: 8 }}>{sel.length} selected</span>
          <Button variant="primary" icon="check" onClick={approve}>{sel.length === 2 ? 'Approve both' : 'Approve'}</Button>
          <Menu className="btn btn-secondary" label="Assign selected items" items={[['MK', 'Maya Kovač'], ['JO', 'Jun Ortiz'], ['DT', 'Dana Tran']].map(([w, n]) => ({ label: n, onSelect: () => assign(w, n) }))}>Assign</Menu>
          <Button onClick={() => setPicked([])}>Clear<kbd>Esc</kbd></Button>
        </div>
      )}
    </>
  )
}
