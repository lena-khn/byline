import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Check, Dialog, Field, Icon, IconButton, IconTile, Menu, SearchField, Tag, Toggle, type Tone } from '../components/ui'
import type { CalEvent, Task } from '../data'
import { uid, useApp } from '../store'

const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const TODAY = 4, NOW = 10.4, FIRST = 16, HOUR = 72
const kinds: [string, Tone][] = [['Interview', 'agent'], ['Reporting', 'accent'], ['Deadline', 'danger'], ['Call', 'warning'], ['Meeting', 'success']]
const clock = (h: number) => `${((Math.floor(h) + 11) % 12) + 1}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`
const toHour = (t: string) => { const [h, m] = t.split(':').map(Number); return h + m / 60 }
const toTime = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`
/** Day label for a week offset, following the design's calendar (Mon 16 December). */
function dayOf(week: number, day: number) {
  const months: [string, number][] = [['November', 30], ['December', 31], ['January', 31], ['February', 28]]
  let n = FIRST + week * 7 + day, m = 1
  while (n < 1 && m > 0) n += months[--m][1]
  while (n > months[m][1] && m < 3) n -= months[m++][1]
  return { n, month: months[m][0], year: m > 1 ? 2027 : 2026 }
}

const Ring = ({ t }: { t: Task }) => <span className={`ring tone-${t.tone}`} style={{ background: `conic-gradient(var(--ts) ${t.left}%, var(--bg-hover) 0)`, margin: 0 }} />

function EventDialog({ slot, onClose, onSave }: { slot: { day: number; start: number }; onClose: () => void; onSave: (e: Omit<CalEvent, 'id' | 'week'>) => void }) {
  const [title, setTitle] = useState('')
  const [day, setDay] = useState(slot.day)
  const [start, setStart] = useState(toTime(slot.start))
  const [end, setEnd] = useState(toTime(slot.start + 1))
  const [kind, setKind] = useState('Interview')
  const [error, setError] = useState('')
  const submit = (e: FormEvent) => { e.preventDefault(); const a = toHour(start), b = toHour(end); if (!(b > a)) return setError('The end time has to be after the start.'); if (a < 8 || b > 18) return setError('Pick a time between 8 am and 6 pm.'); onSave({ title: title.trim(), day, start: a, end: b, tone: kinds.find((k) => k[0] === kind)![1] }) }
  return (
    <Dialog title="New event" onClose={onClose}>
      <form className="col" style={{ gap: 14 }} onSubmit={submit}>
        <Field label="Title" autoFocus required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Interview: port director" />
        <div className="row" style={{ alignItems: 'flex-end' }}><div className="grow"><span className="label">Day</span><Menu className="chip" label="Day" items={names.map((n, i) => ({ label: n, checked: i === day, onSelect: () => setDay(i) }))}>{names[day]}<Icon name="chevron-down" size={12} /></Menu></div><Field label="Starts" type="time" step={900} required value={start} onChange={(e) => { setStart(e.target.value); setError('') }} /><Field label="Ends" type="time" step={900} required value={end} onChange={(e) => { setEnd(e.target.value); setError('') }} /></div>
        {error && <p className="small c-danger" role="alert">{error}</p>}
        <div><span className="label">Type</span><div className="toolbar">{kinds.map(([k, tone]) => <button key={k} type="button" className={`chip${k === kind ? ' on' : ''}`} aria-pressed={k === kind} onClick={() => setKind(k)}><i className={`dot sq tone-${tone}`} />{k}</button>)}</div></div>
        <div className="dialog-foot"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit" disabled={!title.trim()}>Add event</Button></div>
      </form>
    </Dialog>
  )
}

export default function Calendar() {
  const { events, setEvents, tasks, setTasks, overdue, setOverdue, addTask, toast, notConnected } = useApp()
  const navigate = useNavigate()
  const [week, setWeek] = useState(0)
  const [view, setView] = useState<'Week' | 'Day'>('Week')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState({ side: true, prio: true, over: true, notes: true, plan: true })
  const [filter, setFilter] = useState('All')
  const [draftTask, setDraftTask] = useState<string | null>(null)
  const [slot, setSlot] = useState<{ day: number; start: number } | null>(null)
  const [seen, setSeen] = useState<CalEvent | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => { if (innerWidth < 960) setView('Day') }, [])
  const days = view === 'Day' ? [TODAY] : [0, 1, 2, 3, 4]
  const first = dayOf(week, days[0])
  const match = (s: string) => s.toLowerCase().includes(q.trim().toLowerCase())
  const lists: Record<string, (o: (typeof overdue)[0]) => boolean> = { All: () => true, Metro: (o) => o.desk === 'Metro', Data: (o) => o.desk === 'Data', Mine: (o) => o.who === 'Maya Kovač' }
  const late = overdue.filter((o) => lists[filter](o) && match(o.title))
  const finish = (o: (typeof overdue)[0]) => { const before = overdue; setOverdue(overdue.filter((x) => x.id !== o.id)); toast(`${o.title} done`, { action: { label: 'Undo', run: () => setOverdue(before) } }) }
  const place = (e: CalEvent) => ({ top: (e.start - 8) * HOUR + 14, height: (e.end - e.start) * HOUR - 4 })
  const saveTask = (e: FormEvent) => { e.preventDefault(); if (draftTask?.trim()) addTask(draftTask.trim()); setDraftTask(null) }
  return (
    <div className="split">
      {open.side && <aside className="pane cal-side" aria-label="Tasks">
        <div className="head"><h1 className="title grow">Calendar</h1><IconButton icon="panel" label="Hide task list" className="outlined" onClick={() => setOpen({ ...open, side: false })} /></div>
        <SearchField value={q} onChange={setQ} placeholder="Search stories and tasks" />
        <div className="row" style={{ padding: '20px 0 6px' }}><button type="button" className="sec-btn" aria-expanded={open.prio} onClick={() => setOpen({ ...open, prio: !open.prio })}><Icon name="chevron-down" size={14} />Priorities</button><span className="grow" /><button type="button" className="link accent" onClick={() => navigate('/agents/morning-brief')}><Icon name="list" size={14} />Suggestions</button></div>
        {open.prio && <>
          {tasks.filter((t) => match(t.title)).map((t) => <div key={t.id} className="prio"><span style={{ paddingTop: 11 }}><Ring t={t} /></span><span className="stack2 grow"><span className="strong">{t.title}</span><span className="small t3">{t.hint}</span></span><IconButton icon="check" size={14} className="sm" label={`Finish ${t.title}`} onClick={() => { const before = tasks; setTasks(tasks.filter((x) => x.id !== t.id)); toast('Task done', { action: { label: 'Undo', run: () => setTasks(before) } }) }} /></div>)}
          {draftTask === null ? <button type="button" className="row t2" style={{ padding: 8, gap: 6 }} onClick={() => setDraftTask('')}><Icon name="plus" size={14} />Add task</button>
            : <form onSubmit={saveTask} style={{ padding: '4px 0' }}><div className="field"><input autoFocus aria-label="Task name" placeholder="What needs doing?" value={draftTask} onChange={(e) => setDraftTask(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setDraftTask(null)} onBlur={saveTask} /></div></form>}
        </>}
        <hr className="hr" style={{ margin: '14px 0 16px' }} />
        <button type="button" className="sec-btn" aria-expanded={open.over} onClick={() => setOpen({ ...open, over: !open.over })}><Icon name="chevron-down" size={14} />Overdue <Tag small pill tone={overdue.length ? 'danger' : 'success'}>{overdue.length}</Tag></button>
        {open.over && <>
          <div className="toolbar" style={{ padding: '10px 0 8px', flexWrap: 'nowrap' }}>{Object.keys(lists).map((f) => <button key={f} type="button" className={`chip${filter === f ? ' on' : ''}`} style={{ height: 26 }} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}<span className="t3" style={{ fontWeight: 400 }}>{overdue.filter(lists[f]).length}</span></button>)}</div>
          {late.map((o) => <div key={o.id} className="over"><Check label={`Finish ${o.title}`} checked={false} onChange={() => finish(o)} /><span className="stack2 grow"><span className="trunc">{o.title}</span><span className="small t3">{o.desk} · {o.who}</span></span><time>{o.due}</time></div>)}
          {!late.length && <p className="small t3" style={{ padding: 8 }}>{overdue.length ? 'Nothing matches.' : 'Nothing overdue.'}</p>}
        </>}
      </aside>}
      <section className="week" aria-label="Week">
        <div className="week-bar">
          {!open.side && <IconButton icon="panel" label="Show task list" className="outlined" onClick={() => setOpen({ ...open, side: true })} />}
          <h2 className="title">{first.month} {first.year}</h2>
          <IconButton icon="chevron-right" size={16} className="sm flip" label="Previous week" disabled={week <= -3} onClick={() => setWeek(week - 1)} /><IconButton icon="chevron-right" size={16} className="sm" label="Next week" disabled={week >= 6} onClick={() => setWeek(week + 1)} />
          <span className="grow" />
          <Menu className="btn btn-secondary hide-sm" label="Calendar view" align="end" items={[...(['Week', 'Day'] as const).map((v) => ({ label: v, checked: v === view, onSelect: () => setView(v) })), { label: 'Board', checked: false, onSelect: () => navigate('/planning/board') }]}><Icon name="calendar" size={14} />{view}<Icon name="chevron-down" size={14} /></Menu>
          <Button onClick={() => { setWeek(0); scroller.current?.scrollTo({ top: 0, behavior: 'smooth' }) }}>Today</Button>
          <Button variant="primary" icon="plus" onClick={() => setSlot({ day: TODAY, start: 15 })}>New event</Button>
        </div>
        <div className="week-scroll" ref={scroller}><div className={`week-in${view === 'Day' ? ' day' : ''}`} style={{ '--days': days.length } as React.CSSProperties}>
          <div className="week-head">
            <div className="wk days"><span className="mono t3">EST</span>{days.map((d) => { const today = week === 0 && d === TODAY; return <span key={d} style={today ? { color: 'var(--text)' } : undefined}>{names[d]} <b className={today ? 'today' : ''}>{dayOf(week, d).n}</b></span> })}</div>
            <div className="wk allday"><span className="small t3">All day</span>{days.map((d) => <span key={d} />)}
              {week === 0 && <>{view === 'Week' && <div className="banner tone-warning" style={{ left: 60, width: 'calc((100% - 56px) * .6 - 8px)' }}>Council budget week</div>}<div className="banner tone-danger" style={{ right: 4, width: `calc((100% - 56px) / ${days.length} - 8px)` }}>Print close 6:00 pm</div></>}</div>
          </div>
          <div className="wk grid-body">
            <div className="hours">{Array.from({ length: 11 }, (_, i) => <span key={i} style={{ top: i * HOUR + 12 }}>{((i + 7) % 12) + 1} {i + 8 < 12 ? 'AM' : 'PM'}</span>)}{week === 0 && <span className="now-label" style={{ top: (NOW - 8) * HOUR + 12 }}>10:24</span>}</div>
            {days.map((d) => (
              <div key={d} className={`day-col${week === 0 && d === TODAY ? ' today' : ''}`} onClick={(e) => { const y = e.clientY - e.currentTarget.getBoundingClientRect().top - 12; setSlot({ day: d, start: Math.min(17, Math.max(8, 8 + Math.floor((y / HOUR) * 2) / 2)) }) }}>
                {events.filter((e) => e.day === d && (e.week === 'all' || e.week === week)).map((e) => <button key={e.id} type="button" className={`cal-ev tone-${e.tone}${e.end - e.start <= 0.5 ? ' short' : ''}`} style={{ ...place(e), opacity: q && !match(e.title) ? 0.35 : 1 }} onClick={(ev) => { ev.stopPropagation(); setSeen(e) }}><b className="strong">{e.title}{e.end - e.start <= 0.5 && ` · ${clock(e.start)}`}</b>{e.end - e.start > 0.5 && <span>{clock(e.start)} – {clock(e.end)}</span>}</button>)}
                {week === 0 && d === TODAY && <span className="now" style={{ top: (NOW - 8) * HOUR + 11 }} />}
              </div>
            ))}
          </div>
        </div></div>
        {view === 'Week' && <div className="floats">
          {open.notes && <div className="float wide"><div className="row"><IconTile icon="mic" tone="agent" className="s26" /><h3 className="heading grow">Interview notes</h3><IconButton icon="x" size={14} className="sm" label="Dismiss" onClick={() => setOpen({ ...open, notes: false })} /></div><p className="small t2" style={{ padding: '8px 0 8px' }}>Record or upload a call. The Transcriber files quotes with timestamps to the story.</p>{['Timestamped quotes', 'Speaker names', 'Follow-up list'].map((t) => <p key={t} className="small row" style={{ padding: '3px 0' }}><Icon name="check" size={14} className="c-success" />{t}</p>)}<Button icon="mic" style={{ marginTop: 10 }} onClick={() => notConnected('Call recording')}>Start recording</Button></div>}
          {open.plan && <div className="float"><div className="row" style={{ paddingBottom: 8 }}><h3 className="heading grow">Task planning</h3><Menu className="icon-btn sm" label="More" align="end" items={[{ label: 'Open board', icon: 'kanban', onSelect: () => navigate('/planning/board') }, { label: 'Hide this card', icon: 'x', onSelect: () => setOpen({ ...open, plan: false }) }]}><Icon name="more" /></Menu></div>{tasks.slice(0, 2).map((t) => <div key={t.id} className="card row" style={{ padding: 10, marginBottom: 8, borderRadius: 10, gap: 10 }}><Ring t={t} /><span className="stack2 grow"><span className="strong trunc">{t.title}</span><span className="small t3">{t.hint}</span></span></div>)}<button type="button" className="link" onClick={() => setSlot({ day: TODAY, start: 15 })}><Icon name="plus" size={14} />Plan a task</button></div>}
        </div>}
      </section>
      {slot && <EventDialog slot={slot} onClose={() => setSlot(null)} onSave={(e) => { setEvents((all) => [...all, { ...e, id: uid('ev'), week }]); setSlot(null); toast('Event added') }} />}
      {seen && <Dialog title={seen.title} onClose={() => setSeen(null)}><p className="t2">{names[seen.day]} {dayOf(week, seen.day).n} {dayOf(week, seen.day).month}, {clock(seen.start)} – {clock(seen.end)}{seen.week === 'all' && ' · repeats daily'}</p>{seen.tone === 'agent' && <div className="row"><span className="grow">Transcribe this call</span><Toggle label="Transcribe this call" on onChange={() => navigate('/agents/transcriber')} /></div>}<div className="dialog-foot"><Button variant="ghost" onClick={() => { const before = events; setEvents(events.filter((x) => (seen.week === 'all' ? x.title !== seen.title : x.id !== seen.id))); setSeen(null); toast('Event deleted', { action: { label: 'Undo', run: () => setEvents(before) } }) }}>Delete</Button><Button variant="primary" onClick={() => setSeen(null)}>Done</Button></div></Dialog>}
    </div>
  )
}
