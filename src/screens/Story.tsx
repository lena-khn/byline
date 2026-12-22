import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AgentTile } from '../components/Shell'
import { Avatar, Button, Dialog, Empty, Icon, IconButton, Menu, Tabs, Tag, Toggle, type Tone } from '../components/ui'
import { desks, deskTone, people, storySources, storyStatuses, type Claim } from '../data'
import { useApp } from '../store'

const verdictTone: Record<Claim['verdict'], Tone> = { Conflicts: 'danger', 'Needs a 2nd source': 'warning', Supported: 'success' }
type TabId = 'activity' | 'draft' | 'claims' | 'sources'

const ClaimText = ({ c }: { c: Claim }) => (c.id === 'c1' ? <q>About <del>40,000</del> <ins>31,500</ins> daily commuters affected</q> : <q>{c.text}</q>)

const opening = [
  'Two of the four crossings over the east river closed Monday, sending traffic onto routes that were never built to carry it. {c1}, according to the city’s own traffic counts.',
  'The Eastbank crossing shut first, after a sensor alert on Sunday night. {c3}, and {c4}. The mayor’s office would not commit to a reopening date.',
  '{c2}, when an inspection rated them “monitor only”. {c7} this week, and the last ferry of the evening now fills before six.',
]
const claimWords: Record<string, string> = { c1: 'About 40,000 daily commuters are affected', c2: 'Cracks were first reported in 2022', c3: 'A second closed hours later', c4: 'repairs are expected to take six weeks', c7: 'Eleven bus routes were redirected' }

function Draft({ claims, isBridge, onClaim }: { claims: Claim[]; isBridge: boolean; onClaim: () => void }) {
  const { toast } = useApp()
  const fixed = claims.find((c) => c.id === 'c1')?.fixed
  const word = (id: string) => (id === 'c1' && fixed ? 'About 31,500 daily commuters are affected' : claimWords[id])
  const [own, setOwn] = useState<string[] | null>(isBridge ? null : [''])
  const [editing, setEditing] = useState(!isBridge)
  const plain = own ?? opening.map((p) => p.replace(/\{(c\d)\}/g, (_, id) => word(id)))
  const words = plain.join(' ').split(/\s+/).filter(Boolean).length
  return (
    <div className="draft">
      <div className="row" style={{ paddingBottom: 14 }}><span className="small t3 grow">{words} words{isBridge && !own && ' · opening section'}</span>
        <Button icon={editing ? 'check' : 'pen'} onClick={() => { if (editing) toast('Draft kept for this session'); setEditing(!editing) }}>{editing ? 'Done' : 'Edit'}</Button></div>
      {editing ? plain.map((p, i) => <textarea key={i} aria-label={`Paragraph ${i + 1}`} value={p} placeholder="Start writing…" onChange={(e) => setOwn(plain.map((x, j) => (j === i ? e.target.value : x)))} />)
        : own ? own.flatMap((p) => p.split('\n')).map((p, i) => <p key={i}>{p}</p>)
        : opening.map((p, i) => <p key={i}>{p.split(/(\{c\d\})/).map((bit, j) => {
          const id = bit.match(/^\{(c\d)\}$/)?.[1]
          const c = claims.find((x) => x.id === id)
          return c && id ? <mark key={j} className={`tone-${c.fixed ? 'success' : verdictTone[c.verdict]}`} tabIndex={0} role="button" title={c.source} onClick={onClaim} onKeyDown={(e) => e.key === 'Enter' && onClaim()}>{word(id)}</mark> : bit
        })}</p>)}
    </div>
  )
}

export default function Story() {
  const { id } = useParams()
  const app = useApp()
  const { stories, setStories, claims, setClaims, approved, toast, addTask, verifySupported, notConnected, copyLink } = app
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [all, setAll] = useState(false)
  const [later, setLater] = useState(false)
  const [open, setOpen] = useState<string | null>(null)
  const [agents, setAgents] = useState({ 'Fact-checker': true, 'Headline helper': true, 'Social cards': false })
  const [notes, setNotes] = useState<{ story: string; text: string }[]>([])
  const [note, setNote] = useState<string | null>(null)
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open], [role=menu]') || (e.target as HTMLElement).closest('input, textarea, select')) return
      const button = document.querySelector<HTMLElement>(`.story-dock [data-key="${e.key.toLowerCase()}"]`)
      if (button) { e.preventDefault(); button.click() }
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [])
  const active = stories.filter((s) => !s.archived)
  const story = stories.find((s) => s.id === id)
  if (!story) return <Empty title="That story isn’t here" action={<Button onClick={() => navigate('/stories')}>Back to stories</Button>}>It may have been renamed or removed.</Empty>
  const at = active.findIndex((s) => s.id === id)
  const isBridge = story.id === 'MET-142'
  const tab = (params.get('tab') as TabId) || (isBridge ? 'activity' : 'draft')
  const setTab = (t: TabId) => setParams({ tab: t }, { replace: true })
  const patch = (p: Partial<typeof story>) => setStories((s) => s.map((x) => (x.id === id ? { ...x, ...p } : x)))
  const ready = story.status === 'Verified' || story.status === 'Published'
  const markReady = () => { const before = story.status; patch({ status: 'Verified' }); toast('Marked ready', { action: { label: 'Undo', run: () => patch({ status: before }) } }) }
  const saveNote = (e: FormEvent) => { e.preventDefault(); setNotes([...notes, { story: story.id, text: note!.trim() }]); setNote(null); setTab('activity'); toast('Note added') }
  const mine = isBridge ? claims : []

  const act = (c: Claim) => {
    if (c.verdict === 'Conflicts') {
      setClaims((s) => s.map((x) => (x.id === c.id ? { ...x, fixed: '31,500' } : x)))
      toast('Changed to 31,500 in the draft', { action: { label: 'Undo', run: () => setClaims((s) => s.map((x) => (x.id === c.id ? { ...x, fixed: undefined } : x))) } })
    } else if (c.verdict === 'Supported') setOpen(open === c.id ? null : c.id)
    else addTask(`Find a second source: ${c.text.toLowerCase()}`)
  }
  const ledger = (list: Claim[], collapsible: boolean) => (
    <div className="ledger">
      {(collapsible && !all ? list.slice(0, 4) : list).map((c) => (
        <div key={c.id} className="claim">
          <span className={`small strong ${c.fixed ? 'c-success' : `c-${verdictTone[c.verdict]}`}`}>{c.fixed ? 'Fixed' : c.verified ? 'Verified' : c.verdict}</span>
          <div className="stack2"><ClaimText c={c} /><span className="small t3">{c.source}</span>{open === c.id && <span className="small t2">Matched word for word. Checked today at 11:40 am.</span>}</div>
          {c.fixed ? <span className="link" style={{ color: 'var(--success-on)' }}><Icon name="check" size={12} /></span> : <button type="button" className="link" onClick={() => act(c)}>{c.verdict === 'Conflicts' ? 'Fix in draft' : c.verdict === 'Supported' ? (open === c.id ? 'Hide' : 'View') : 'Find source'}</button>}
        </div>
      ))}
      {collapsible && list.length > 4 && <button type="button" className="more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show fewer' : `${list.length - 4} more claims`}<Icon name="chevron-down" size={12} className={all ? 'flip' : ''} /></button>}
    </div>
  )
  const picker = (label: string, value: string, options: string[], set: (v: string) => void, view: React.ReactNode, names?: Record<string, string>) => (
    <div className="prop"><span>{label}</span><Menu className="prop-btn" label={label} items={options.map((o) => ({ label: names?.[o] ?? o, checked: o === value, onSelect: () => set(o) }))}>{view}</Menu></div>
  )
  const who = Object.keys(people).filter((p) => p !== 'EB')
  const statusTone: Record<string, Tone> = { Draft: 'neutral', Reporting: 'accent', 'In review': 'warning', Verified: 'success', Published: 'accent' }
  return (
    <div className="split">
      <section className="pane grow">
        <div className="bar">
          <Icon name="story" /><div className="crumbs"><Link to="/stories">Stories</Link><i>/</i><span>{story.desk}</span><i>/</i><span>{story.id}</span></div><span className="grow" />
          {at >= 0 && <><span className="small t3 hide-sm">{at + 1} of {active.length}</span><IconButton icon="chevron-right" label="Next story" size={14} disabled={at === active.length - 1} onClick={() => navigate(`/stories/${active[at + 1].id}`)} /></>}
          <Button icon="link" onClick={copyLink}>Share</Button>
        </div>
        <article className="story-body">
          <h1>{story.title}</h1>
          <p className="small t3" style={{ padding: '12px 0 16px' }}>{isBridge ? <><span className="strong c-danger">Due today, 4:00 pm</span>  ·  Maya Kovač, Jun Ortiz, Sam Lee</> : people[story.who]}  ·  {story.formats.join(' + ')}</p>
          {story.deck && <p className="deck">{story.deck}</p>}
          <div style={{ padding: '24px 0 16px' }}><Tabs label="Story" value={tab} onChange={setTab} tabs={[{ id: 'activity', label: 'Activity' }, { id: 'draft', label: 'Draft' }, { id: 'claims', label: 'Claims', count: mine.length }, { id: 'sources', label: 'Sources', count: isBridge ? storySources.length : 0 }]} /></div>
          {tab === 'activity' && <div className="timeline">
            <div className="ev"><Avatar who={story.who} /><b className="strong">{people[story.who]}</b><span className="t2">created the story</span><span className="small t3">· {isBridge ? '9:02 am' : story.when}</span></div>
            {isBridge && <>
              <div className="ev"><Avatar who="JO" /><b className="strong">Jun Ortiz</b><span className="t2">added 2 sources from city records</span><span className="small t3">· 10:15 am</span></div>
              <div>
                <div className="ev" style={{ gap: 8, paddingBottom: 10 }}><AgentTile id="fact-checker" check /><b className="strong">Fact-checker</b><span className="t2">checked 7 claims against the draft</span><span className="small t3">· 11:40 am</span></div>
                {ledger(mine, true)}
                <div className="approval">{approved ? <><span className="ok-dot s16"><Icon name="check" size={10} /></span><span className="t2">You marked the 3 supported claims as verified.</span></> : later ? <><span className="t2 grow">Left for later. It’s still in your inbox.</span><Button variant="ghost" onClick={() => setLater(false)}>Review now</Button></> : <><span className="grow">Mark the 3 supported claims as verified?</span><Button variant="ghost" onClick={() => setLater(true)}>Not yet</Button><Button variant="primary" onClick={verifySupported}>Approve</Button></>}</div>
              </div>
            </>}
            {notes.filter((n) => n.story === story.id).map((n, i) => <div key={i} className="ev"><Avatar who="MK" /><b className="strong">Maya Kovač</b><span className="t2">{n.text}</span><span className="small t3">· just now</span></div>)}
          </div>}
          {tab === 'draft' && <Draft key={story.id} claims={mine} isBridge={isBridge} onClaim={() => setTab('claims')} />}
          {tab === 'claims' && (mine.length ? ledger(mine, false) : <Empty title="No claims checked yet" action={<Button onClick={() => navigate('/agents/fact-checker')}>Open Fact-checker</Button>}>Write a draft first, then ask the Fact-checker to read it.</Empty>)}
          {tab === 'sources' && (isBridge ? storySources.map((s) => <div key={s.name} className="source-row"><Icon name="file" size={14} /><div className="stack2 grow">{s.kind === 'Interview' ? <Link to="/interview" className="strong link-row">{s.name}</Link> : <span className="strong">{s.name}</span>}<span className="small t3">{s.note}</span></div><Tag tone={s.tone}>{s.kind}</Tag></div>) : <Empty title="No sources attached" action={<Button onClick={() => navigate('/vault')}>Open source vault</Button>}>Link a document, an interview or someone from the vault.</Empty>)}
        </article>
        <div className="story-dock" role="toolbar" aria-label="Story actions">
          {tab !== 'draft' && <button type="button" data-key="e" onClick={() => setTab('draft')}><Icon name="pen" size={14} />Open draft<kbd>E</kbd></button>}
          <button type="button" data-key="n" onClick={() => setNote('')}><Icon name="quote" size={14} />Add note<kbd>N</kbd></button>
          <button type="button" data-key="d" disabled={ready} onClick={markReady}><Icon name="check" size={14} />{ready ? 'Ready' : 'Mark ready'}<kbd>D</kbd></button>
        </div>
        {note !== null && <Dialog title="Add a note" onClose={() => setNote(null)}><form className="col" style={{ gap: 14 }} onSubmit={saveNote}><textarea className="note-in" autoFocus aria-label="Note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What should the desk know?" /><div className="dialog-foot"><Button variant="ghost" onClick={() => setNote(null)}>Cancel</Button><Button variant="primary" type="submit" disabled={!note.trim()}>Add note</Button></div></form></Dialog>}
      </section>
      <aside className="pane props" aria-label="Details">
        <div className="bar"><span className="strong grow">Details</span><Menu className="icon-btn sm" label="More" align="end" items={[{ label: 'Copy link', icon: 'link', onSelect: copyLink }, { label: 'Archive story', icon: 'file', onSelect: () => { patch({ archived: true }); navigate('/stories'); toast('Story archived') } }]}><Icon name="more" /></Menu></div>
        <div className="props-body">
          {picker('Status', story.status, storyStatuses, (v) => patch({ status: v as typeof story.status }), <><i className={`dot tone-${statusTone[story.status]}`} />{story.status}</>)}
          {picker('Desk', story.desk, desks, (v) => patch({ desk: v }), <><i className={`dot sq tone-${deskTone[story.desk]}`} />{story.desk}</>)}
          {picker('Reporter', story.who, who, (v) => patch({ who: v }), <><Avatar who={story.who} />{people[story.who]}</>, people)}
          {picker('Editor', story.editor, who, (v) => patch({ editor: v }), <><Avatar who={story.editor} />{people[story.editor]}</>, people)}
          <div className="prop"><span>Due</span><span className="row" style={{ gap: 6 }}><Icon name="clock" size={14} />{isBridge || story.id === 'MET-139' ? 'Today, 4:00 pm' : 'No date yet'}</span></div>
          {picker('Priority', story.priority, ['High', 'Medium', 'Low'], (v) => patch({ priority: v as typeof story.priority }), <><i className={`dot tone-${{ High: 'danger', Medium: 'warning', Low: 'neutral' }[story.priority]}`} />{story.priority}</>)}
          {isBridge && <div className="prop"><span>Tags</span><span className="row" style={{ gap: 4 }}><Tag small tone="accent">Transport</Tag><Tag small tone="danger">Breaking</Tag></span></div>}
          <h3 className="small strong">Agents on this story</h3>
          {(Object.keys(agents) as (keyof typeof agents)[]).map((a) => <div key={a} className="line"><i className={`dot tone-${agents[a] ? (a === 'Fact-checker' ? 'success' : 'accent') : 'neutral'}`} />{a}<span className="small t3 grow">{agents[a] ? (a === 'Fact-checker' ? 'Running' : 'Suggest only') : 'Off'}</span><Toggle label={a} on={agents[a]} onChange={(v) => setAgents({ ...agents, [a]: v })} /></div>)}
          <h3 className="small strong">Actions</h3>
          <button type="button" className="line" onClick={() => navigate('/agents/transcriber')}><Icon name="workflow" size={14} /><span className="grow">Run a workflow</span><Icon name="chevron-right" size={14} /></button>
          <button type="button" className="line" onClick={() => notConnected('The copy desk queue')}><Icon name="mail" size={14} /><span className="grow">Send to copy desk</span><Icon name="chevron-right" size={14} /></button>
          <button type="button" className="line" onClick={() => addTask(`Correction: ${story.title}`)}><Icon name="alert" size={14} /><span className="grow">Start a correction</span><Icon name="chevron-right" size={14} /></button>
          <h3 className="small strong">Approvers</h3>
          <div className="line"><Avatar who={story.editor} /><span className="grow">{people[story.editor]}</span><Tag small tone={isBridge ? 'success' : 'neutral'}>{isBridge ? 'Approved' : 'Not asked'}</Tag></div>
          <div className="line"><Avatar who="MK" /><span className="grow">Maya Kovač</span><Tag small tone={isBridge ? (approved ? 'success' : 'warning') : 'neutral'}>{isBridge ? (approved ? 'Approved' : 'Waiting') : 'Not asked'}</Tag></div>
        </div>
      </aside>
    </div>
  )
}
