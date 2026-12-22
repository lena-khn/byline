import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Avatar, Button, Dialog, Empty, Field, Icon, IconButton, IconTile, Menu, Tag } from '../components/ui'
import { columns, people, type BoardCard, type Column } from '../data'
import { uid, useApp } from '../store'

const Face = ({ who }: { who: string }) => (who === 'AI' ? <IconTile icon="bot" tone="agent" size={12} className="s22" /> : <Avatar who={who} />)

export default function Board() {
  const { view } = useParams()
  const { cards, setCards, toast, notConnected } = useApp()
  const navigate = useNavigate()
  const [who, setWho] = useState('Anyone')
  const [drag, setDrag] = useState('')
  const [over, setOver] = useState<{ col: Column; before: string } | null>(null)
  const [adding, setAdding] = useState<Column | null>(null)
  const [title, setTitle] = useState('')
  const [seen, setSeen] = useState<BoardCard | null>(null)
  if (view !== 'board' && view !== 'list') return <Navigate to="/planning" replace />
  const shown = cards.filter((c) => who === 'Anyone' || c.who === who)
  const move = (id: string, col: Column, before = '') => setCards((all) => {
    const card = all.find((c) => c.id === id)
    if (!card || before === id) return all
    const rest = all.filter((c) => c.id !== id)
    const at = before ? rest.findIndex((c) => c.id === before) : rest.length
    return [...rest.slice(0, at), { ...card, col }, ...rest.slice(at)]
  })
  const drop = (col: Column) => { if (drag) { const c = cards.find((x) => x.id === drag)!; move(drag, col, over?.col === col ? over.before : ''); if (c.col !== col) toast(`Moved to ${col}`, { action: { label: 'Undo', run: () => setCards(cards) } }) } setDrag(''); setOver(null) }
  const add = (e: FormEvent) => { e.preventDefault(); setCards((all) => [...all, { id: uid('card'), col: adding!, area: 'New task', title: title.trim(), who: 'MK', due: 'No date', notes: 0 }]); setAdding(null); setTitle(''); toast('Task added') }
  const moves = (c: BoardCard) => columns.filter((x) => x.id !== c.col).map((x) => ({ label: `Move to ${x.id}`, onSelect: () => { move(c.id, x.id); toast(`Moved to ${x.id}`) } }))
  return (
    <>
      <header className="board-head">
        <div className="row small t3"><Icon name="calendar" size={14} />Planning <span>/</span> <span className="t2">Metro desk</span></div>
        <div className="row" style={{ gap: 12, padding: '10px 0 12px', flexWrap: 'wrap' }}><h1 className="title">Bridge closures package</h1><Tag tone="accent">Publishing Mon</Tag><span className="grow" /><span className="avatars hide-sm">{['MK', 'JO', 'SL'].map((w) => <Avatar key={w} who={w} size={26} />)}</span>
          <Menu className="btn btn-secondary" label="Filter by person" align="end" items={['Anyone', 'MK', 'JO', 'SL'].map((w) => ({ label: people[w] ?? w, checked: w === who, onSelect: () => setWho(w) }))}><Icon name="filter" size={14} />{who === 'Anyone' ? 'Filter' : people[who]}</Menu><Button variant="primary" icon="plus" onClick={() => setAdding('Pitched')}>New task</Button></div>
        <nav className="views" aria-label="Views"><Link to="/planning"><Icon name="calendar" size={14} />Calendar</Link><Link to="/planning/board" className={view === 'board' ? 'on' : ''}><Icon name="kanban" size={14} />Board</Link><Link to="/planning/list" className={view === 'list' ? 'on' : ''}><Icon name="list" size={14} />List</Link><button type="button" className="t3" onClick={() => notConnected('Saving custom views')}><Icon name="plus" size={14} />Add view</button></nav>
      </header>
      {view === 'board' ? <div className="board">
        {columns.map((col) => {
          const list = shown.filter((c) => c.col === col.id)
          return (
            <section key={col.id} className={`bcol tone-${col.tone}${drag && over?.col === col.id ? ' over-col' : ''}`} aria-label={`${col.id}, ${list.length} tasks`} onDragOver={(e) => { e.preventDefault(); if (over?.col !== col.id) setOver({ col: col.id, before: '' }) }} onDrop={(e) => { e.preventDefault(); drop(col.id) }}>
              <div className="bcol-head"><i className="dot" style={{ width: 8, height: 8 }} /><h2 className="strong" style={{ fontSize: 14 }}>{col.id}</h2><span className="small t3 grow">{list.length}</span><IconButton icon="plus" size={14} className="sm" label={`Add to ${col.id}`} onClick={() => setAdding(col.id)} /></div>
              {list.map((c) => (
                <article key={c.id} className={`bcard${drag === c.id ? ' dragging' : ''}`} draggable style={drag && over?.before === c.id && drag !== c.id ? { boxShadow: '0 -3px 0 -1px var(--blue)' } : undefined} onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', c.id); setDrag(c.id) }} onDragEnd={() => { setDrag(''); setOver(null) }} onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setOver({ col: col.id, before: c.id }) }}>
                  <span className="small t3 row" style={{ gap: 4 }}>Bridge closures<Icon name="chevron-right" size={12} />{c.area}</span>
                  <button type="button" className="strong" style={{ width: '100%' }} onClick={() => setSeen(c)}>{c.title}</button>
                  {c.tag && <span><Tag tone={c.tag[1]}>{c.tag[0]}</Tag></span>}
                  <div className="bmeta"><Face who={c.who} /><span className={c.flag === 'danger' ? 'c-danger' : ''}>{c.flag && <Icon name="flag" size={12} className={`c-${c.flag}`} />}{c.due}</span><span className="grow" /><span className="t3" title={`${c.notes} notes`}><Icon name="comment" size={12} />{c.notes}</span>{c.tasks && <span className="t3" title={`${c.tasks} steps done`}><Icon name="subtask" size={12} />{c.tasks}</span>}</div>
                  <Menu className="icon-btn sm" label={`Move ${c.title}`} align="end" items={moves(c)}><Icon name="more" size={14} /></Menu>
                </article>
              ))}
              <button type="button" className="link" style={{ padding: 6, width: 'fit-content' }} onClick={() => setAdding(col.id)}><Icon name="plus" size={14} />New task</button>
            </section>
          )
        })}
      </div> : <div className="scroll-x">{shown.length ? shown.map((c) => <div key={c.id} className="list-row"><button type="button" className="link-row trunc" onClick={() => setSeen(c)}>{c.title}</button><span className={`row small t2 tone-${columns.find((x) => x.id === c.col)!.tone}`}><i className="dot" />{c.col}</span><span className="small t3">{c.area}</span><span className={`small ${c.flag === 'danger' ? 'c-danger' : 't2'}`}>{c.due}</span><Menu className="icon-btn sm" label={`Move ${c.title}`} align="end" items={moves(c)}><Icon name="more" size={14} /></Menu></div>) : <Empty title="Nothing here for this person" />}</div>}
      {adding && <Dialog title={`New task in ${adding}`} onClose={() => setAdding(null)}><form className="col" style={{ gap: 14 }} onSubmit={add}><Field label="Task" autoFocus required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs doing?" /><div className="dialog-foot"><Button variant="ghost" onClick={() => setAdding(null)}>Cancel</Button><Button variant="primary" type="submit" disabled={!title.trim()}>Add task</Button></div></form></Dialog>}
      {seen && <Dialog title={seen.title} onClose={() => setSeen(null)}><div className="row"><Face who={seen.who} /><span>{people[seen.who] ?? 'Transcriber'}</span><span className="t3">·</span><span className="t2">{seen.due}</span><span className="grow" /><Tag tone={columns.find((c) => c.id === seen.col)!.tone}>{seen.col}</Tag></div><p className="t2">{seen.tasks ? `${seen.tasks.replace('/', ' of ')} steps done · ` : ''}{seen.notes} {seen.notes === 1 ? 'note' : 'notes'}</p><div className="dialog-foot"><Button variant="ghost" onClick={() => { const before = cards; setCards(cards.filter((c) => c.id !== seen.id)); setSeen(null); toast('Task deleted', { action: { label: 'Undo', run: () => setCards(before) } }) }}>Delete</Button><Button variant="primary" onClick={() => navigate(seen.area === 'Interviews' ? '/agents/transcriber' : '/stories/MET-142')}>Open story</Button></div></Dialog>}
    </>
  )
}
