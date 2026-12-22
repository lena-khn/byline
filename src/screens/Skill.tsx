import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button, Icon, IconButton, IconTile, Menu, SearchField, Select, Tag, Toggle, type Tone } from '../components/ui'
import { agentNames } from '../data'
import { useApp } from '../store'

type Perm = { name: string; hint: string; kind: 'Read' | 'Write'; value: string | boolean }
type Tool = { name: string; icon: string; tone: Tone; hint: string; perms: Perm[] }
const read = (name: string, hint: string, value = 'Allow'): Perm => ({ name, hint, kind: 'Read', value })
const write = (name: string, hint: string, value = false): Perm => ({ name, hint, kind: 'Write', value })
const allTools: Tool[] = [
  { name: 'Newsroom archive', icon: 'file', tone: 'accent', hint: 'Search 40 years of published stories, corrections and photo captions.', perms: [read('Search stories', 'Full text and headlines'), read('Read corrections', 'Past corrections and notes'), read('Open unpublished drafts', 'Other desks’ work in progress', 'Ask'), read('Read photo captions', 'Captions and credits', 'Auto'), write('Add archive links', 'Inserts links into a draft'), write('Save research notes', 'Private to this story', true)] },
  { name: 'AP wires', icon: 'zap', tone: 'warning', hint: 'Read wire copy as it moves, with embargo times.', perms: [read('Search wires', 'Last 30 days'), read('Read embargoed copy', 'Before its release time', 'Ask')] },
  { name: 'City open data', icon: 'globe', tone: 'success', hint: 'Look up traffic, budget and permit records from the city.', perms: [read('Query datasets', 'Public records only'), write('Attach data tables', 'Adds a table to the story')] },
  { name: '#metro-desk', icon: 'hash', tone: 'agent', hint: 'Post results to the desk’s Slack channel.', perms: [write('Post messages', 'Results only, never drafts', true)] },
]
const seeds: Record<string, { name: string; what: string; when: string; steps: string[] }[]> = {
  'fact-checker': [
    { name: 'Check a claim', what: 'Finds the evidence behind a single sentence and tells you how sure it is.', when: 'When a reporter highlights a sentence and asks “is this right?”, or when a draft moves to review and contains numbers, dates or named sources.', steps: ['Pull the exact sentence and any numbers in it.', 'Search @[Newsroom archive] and @[AP wires] for the same fact.', 'Check official data through @[City open data] first.', 'Rate it: supported, needs a second source, or conflicts.', 'Never edit the draft. Post the result to @[#metro-desk]'] },
    { name: 'Reconcile numbers', what: 'Compares every figure in a draft with official data.', when: 'When a draft contains totals, percentages or money.', steps: ['List every number in the draft.', 'Look each one up in @[City open data].', 'Flag any figure that is more than 1% off.'] },
    { name: 'Check names', what: 'Confirms spelling, titles and roles.', when: 'When a draft names a person or an organization.', steps: ['List every name and title.', 'Compare them with @[Newsroom archive].', 'Flag anything spelled two ways.'] },
    { name: 'Trace a quote', what: 'Matches quotes to the recording they came from.', when: 'When a draft contains a direct quote.', steps: ['Find the quote in the transcript.', 'Show the timestamp and the exact words.'] },
  ],
  'port-watch': [{ name: 'Compare filings', what: 'Shows what changed between two versions.', when: 'When a new revision is posted.', steps: ['Line up both versions clause by clause.', 'Explain each change in one sentence.', 'Search @[Newsroom archive] for past coverage.'] }, { name: 'Summarize minutes', what: 'Pulls votes and decisions from board minutes.', when: 'When minutes are posted.', steps: ['List every vote.', 'Name who voted against.'] }],
  'morning-brief': [{ name: 'Read the wires', what: 'Collects overnight stories for your desk.', when: 'Every weekday at 7:00 am.', steps: ['Search @[AP wires] since 6:00 pm.', 'Keep only stories about our area.'] }, { name: 'Write the brief', what: 'Writes five lines, each linked to its source.', when: 'After the wires are read.', steps: ['Pick the five most useful items.', 'Write one plain sentence for each.'] }],
}

function StepText({ text }: { text: string }) {
  return <p>{text.split(/(@\[[^\]]+\])/).map((bit, i) => { const t = bit.match(/^@\[(.+)\]$/) && allTools.find((x) => `@[${x.name}]` === bit); return t ? <Tag key={i} tone={t.tone}><Icon name={t.icon} size={12} />{t.name}</Tag> : bit })}</p>
}

export default function Skill() {
  const { id = 'fact-checker', skill = '0' } = useParams()
  return <Editor key={id + skill} id={id in seeds ? id : 'fact-checker'} index={Number(skill) || 0} />
}
function Editor({ id, index }: { id: string; index: number }) {
  const { toast } = useApp()
  const seed = seeds[id][index] ?? seeds[id][0]
  const [name, setName] = useState(seed.name)
  const [when, setWhen] = useState(seed.when)
  const [steps, setSteps] = useState(seed.steps)
  const [draft, setDraft] = useState('')
  const [tools, setTools] = useState(() => allTools.filter((t) => t.name !== '#metro-desk' && (index === 0 || seed.steps.some((s) => s.includes(t.name)))))
  const [open, setOpen] = useState(tools[0]?.name ?? '')
  const [q, setQ] = useState('')
  const [dirty, setDirty] = useState(false)
  const [testing, setTesting] = useState<'no' | 'busy' | 'done'>('no')
  const tool = tools.find((t) => t.name === open)
  const at = draft.match(/@([^\]@[]*)$/)
  const hits = at ? allTools.filter((t) => t.name.toLowerCase().includes(at[1].toLowerCase())) : []
  const mention = (n: string) => { setDraft(draft.replace(/@[^\]@[]*$/, `@[${n}] `)); document.getElementById('step-input')?.focus() }
  const addStep = (e: FormEvent) => { e.preventDefault(); if (hits.length && at) return mention(hits[0].name); if (draft.trim()) { setSteps([...steps, draft.trim()]); setDraft(''); setDirty(true) } }
  const setPerm = (perm: string, value: string | boolean) => { setDirty(true); setTools(tools.map((t) => (t.name === open ? { ...t, perms: t.perms.map((p) => (p.name === perm ? { ...p, value } : p)) } : t))) }
  const drop = (n: string) => { const next = tools.filter((t) => t.name !== n); setTools(next); setDirty(true); if (open === n) setOpen(next[0]?.name ?? '') }
  const missing = allTools.filter((t) => !tools.some((x) => x.name === t.name))
  return (
    <div className="split">
      <section className="pane grow">
        <div className="bar"><Icon name="bot" /><div className="crumbs"><span>Agents</span><i>/</i><Link to={`/agents/${id}`}>{agentNames[id]}</Link><i>/</i><span>{name}</span></div><span className="grow" /><Button variant="ghost" icon="play" disabled={testing === 'busy'} onClick={() => { setTesting('busy'); setTimeout(() => setTesting('done'), 1100) }}>Test run</Button><Button variant="primary" disabled={!dirty || !name.trim() || !steps.length} onClick={() => { setDirty(false); toast('Skill saved for this session') }}>{dirty ? 'Save skill' : 'Saved'}</Button></div>
        <div className="skill-body">
          <input className="title" style={{ border: 0, outline: 0, width: '100%', padding: 0, background: 'none' }} aria-label="Skill name" value={name} onChange={(e) => { setName(e.target.value); setDirty(true) }} />
          <p className="t2" style={{ paddingTop: 6 }}>{seed.what}</p>
          {testing !== 'no' && <div className="card row" role="status" style={{ padding: 12, marginTop: 20 }}>{testing === 'busy' ? <><Icon name="loader" size={14} className="spin" />Checking the steps…</> : <><span className="ok-dot s16"><Icon name="check" size={10} /></span><span className="grow">{steps.length} steps read cleanly, {tools.length} {tools.length === 1 ? 'tool' : 'tools'} allowed.</span><IconButton icon="x" size={14} className="sm" label="Dismiss" onClick={() => setTesting('no')} /></>}</div>}
          <h3>When to use it</h3><p className="small t3" style={{ padding: '2px 0 8px' }}>Describe what should trigger this skill.</p>
          <textarea className="textarea" aria-label="When to use it" value={when} onChange={(e) => { setWhen(e.target.value); setDirty(true) }} />
          <h3>Steps</h3><p className="small t3" style={{ paddingTop: 2 }}>Plain language. Mention sources and tools with @.</p>
          <ol className="steps">{steps.map((s, i) => <li key={i + s}><StepText text={s} /><IconButton icon="x" size={12} className="sm" label={`Remove step ${i + 1}`} onClick={() => { setSteps(steps.filter((_, j) => j !== i)); setDirty(true) }} /></li>)}{!steps.length && <li className="t3">Add at least one step.</li>}</ol>
          <form className="step-add" onSubmit={addStep}><div className="field"><Icon name="plus" size={14} /><input id="step-input" autoComplete="off" aria-label="Add a step" placeholder="Add a step. Type @ to mention a source, desk or tool" value={draft} onChange={(e) => setDraft(e.target.value)} /></div>
            {hits.length > 0 && <div className="menu mention" style={{ position: 'absolute' }}>{hits.map((t) => <button key={t.name} type="button" onClick={() => mention(t.name)}><Icon name={t.icon} size={14} />{t.name}</button>)}</div>}</form>
          <div className="row" style={{ padding: '24px 0 10px' }}><div className="stack2 grow"><b className="strong">Tools</b><span className="small t3">What this skill is allowed to use.</span></div>{missing.length > 0 && <Menu className="btn btn-secondary" label="Add a tool" align="end" items={missing.map((t) => ({ label: t.name, icon: t.icon, onSelect: () => { setTools([...tools, t]); setOpen(t.name); setDirty(true) } }))}><Icon name="plus" size={14} />Add</Menu>}</div>
          <div className="col" style={{ gap: 6 }}>{tools.map((t) => <div key={t.name} className={`tool${open === t.name ? ' on' : ''}`}><IconTile icon={t.icon} tone={t.tone} className="s26" /><span className="strong grow">{t.name}</span>{open !== t.name && <Button variant="ghost" onClick={() => setOpen(t.name)}>Configure</Button>}<IconButton icon="x" size={14} className="sm" label={`Remove ${t.name}`} onClick={() => drop(t.name)} /></div>)}</div>
        </div>
      </section>
      {tool && <aside className="pane perm" aria-label={`${tool.name} permissions`}>
        <div style={{ padding: 14, display: 'flex', justifyContent: 'flex-end' }}><IconButton icon="x" className="sm" label="Close permissions" onClick={() => setOpen('')} /></div>
        <div className="col" style={{ alignItems: 'center', textAlign: 'center', padding: '0 40px 16px' }}><IconTile icon={tool.icon} tone={tool.tone} size={20} className="s48" /><h2 className="heading" style={{ paddingTop: 10 }}>{tool.name}</h2><p className="small t3" style={{ paddingTop: 4 }}>{tool.hint}</p></div>
        <div style={{ padding: '0 20px 24px' }}><SearchField quiet value={q} onChange={setQ} placeholder="Search permissions" />
          {(['Read', 'Write'] as const).map((k) => { const list = tool.perms.filter((p) => p.kind === k && p.name.toLowerCase().includes(q.toLowerCase())); return list.length > 0 && <div key={k}><h3 className="small strong t2" style={{ padding: '12px 0 8px' }}>{k}</h3><div className="card">{list.map((p) => <div key={p.name} className="setting-row" style={{ padding: '10px 12px' }}><span className="stack2 grow"><span className="strong">{p.name}</span><span className="small t3">{p.hint}</span></span>{typeof p.value === 'boolean' ? <Toggle label={p.name} on={p.value} onChange={(v) => setPerm(p.name, v)} /> : <Select label={p.name} value={p.value} options={['Allow', 'Ask', 'Auto', 'Never']} onChange={(v) => setPerm(p.name, v)} />}</div>)}</div></div> })}
        </div>
      </aside>}
    </div>
  )
}
