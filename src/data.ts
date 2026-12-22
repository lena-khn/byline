import type { Tone } from './components/ui'

export const people: Record<string, string> = { MK: 'Maya Kovač', JO: 'Jun Ortiz', SL: 'Sofia Lind', DT: 'Dana Tran', RA: 'Ravi Anand', EB: 'Elena Brook' }
export const deskTone: Record<string, Tone> = { Metro: 'accent', Investigations: 'agent', Climate: 'success', Politics: 'warning', Data: 'success' }
export const desks = ['Metro', 'Investigations', 'Climate', 'Politics']

export type StoryStatus = 'Draft' | 'Reporting' | 'In review' | 'Verified' | 'Published'
export const storyStatuses: StoryStatus[] = ['Draft', 'Reporting', 'In review', 'Verified', 'Published']
export type Story = { id: string; title: string; status: StoryStatus; priority: 'High' | 'Medium' | 'Low'; formats: string[]; desk: string; when: string; who: string; editor: string; archived?: boolean; deck?: string }
const s = (id: string, title: string, status: StoryStatus, priority: Story['priority'], formats: string, desk: string, when: string, who: string, archived = false): Story =>
  ({ id, title, status, priority, formats: formats.split(','), desk, when, who, editor: who === 'JO' ? 'DT' : 'JO', archived })
export const initialStories: Story[] = [
  { ...s('MET-142', 'Bridge closures leave east side commuters stranded', 'In review', 'High', 'Web,Print', 'Metro', '2 min ago', 'MK'),
    deck: 'Two of the four east river crossings closed Monday for emergency repairs. We’re tracking detours, the repair timeline, and who knew about the cracks and when.' },
  s('INV-031', 'Who profits from the city’s water contracts', 'In review', 'High', 'Longform,Legal review', 'Investigations', '4 min ago', 'DT'),
  s('MET-139', 'Council budget vote: what changes for schools', 'Draft', 'Medium', 'Web', 'Metro', '12 min ago', 'MK'),
  s('CLI-077', 'Heat records broken in 11 of 14 stations', 'Verified', 'Medium', 'Data,Web', 'Climate', '18 min ago', 'SL'),
  s('POL-210', 'Mayor’s transit pledge, one year later', 'Reporting', 'Low', 'Explainer', 'Politics', '27 min ago', 'RA'),
  s('INV-029', 'Port authority quietly amends lease terms', 'Draft', 'Medium', 'Monitor', 'Investigations', '41 min ago', 'JO'),
  s('CLI-074', 'Flood map update: 2,300 homes newly at risk', 'Published', 'Low', 'Data,Print', 'Climate', '1 h ago', 'SL'),
  s('MET-131', 'Library hours restored after petition', 'Published', 'Low', 'Web', 'Metro', '1 h ago', 'MK'),
  s('POL-205', 'Fact check: three claims from the debate', 'Verified', 'Medium', 'Fact check', 'Politics', '2 h ago', 'RA'),
  s('MET-128', 'Night market returns to Dock Street', 'Draft', 'Low', 'Web', 'Metro', '3 h ago', 'JO'),
  s('INV-027', 'Hospital billing errors, by the numbers', 'In review', 'Medium', 'Data,Legal review', 'Investigations', '4 h ago', 'DT'),
  s('CLI-070', 'Why the river smells this week', 'Reporting', 'Low', 'Explainer', 'Climate', '5 h ago', 'SL'),
  s('MET-125', 'Bike lane pilot extended to Harbor Ave', 'Published', 'Low', 'Web', 'Metro', 'Yesterday', 'MK'),
  s('POL-199', 'Turnout estimates for the March primary', 'Draft', 'Low', 'Data', 'Politics', 'Yesterday', 'RA'),
  s('MET-121', 'Snow plan: what the city learned', 'Published', 'Low', 'Web', 'Metro', 'Yesterday', 'JO'),
  s('INV-018', 'Terminal B contract went to a board member’s firm', 'Published', 'Low', 'Longform', 'Investigations', 'Oct 2', 'DT', true),
  s('MET-097', 'Dock Street fire: the first 24 hours', 'Published', 'Low', 'Web', 'Metro', 'Sep 14', 'JO', true),
]

export type Claim = { id: string; text: string; fixed?: string; source: string; verdict: 'Conflicts' | 'Needs a 2nd source' | 'Supported'; verified?: boolean }
export const initialClaims: Claim[] = [
  { id: 'c1', text: 'About 40,000 daily commuters affected', source: 'DOT count says 31,500', verdict: 'Conflicts' },
  { id: 'c2', text: 'Cracks were first reported in 2022', source: 'Inspection memo only', verdict: 'Needs a 2nd source' },
  { id: 'c3', text: 'Two of four crossings closed Monday', source: 'DOT notice #2291', verdict: 'Supported' },
  { id: 'c4', text: 'Repairs expected to take 6 weeks', source: 'Mayor’s office, 9:30 am', verdict: 'Supported' },
  { id: 'c5', text: 'Ferry capacity doubled Monday', source: 'Port authority only', verdict: 'Needs a 2nd source' },
  { id: 'c6', text: 'Second bridge reopens March 3', source: 'Cllr. Ruiz only', verdict: 'Needs a 2nd source' },
  { id: 'c7', text: 'Eleven bus routes were redirected', source: 'Transit bulletin, Dec 16', verdict: 'Supported' },
]
export const storySources = [
  { name: 'DOT traffic count, November 2026', kind: 'Public record', note: 'Page 4, daily crossings', tone: 'success' as Tone },
  { name: 'DOT notice #2291', kind: 'Public record', note: 'Closure order, filed Monday', tone: 'success' as Tone },
  { name: 'Inspection memo, 2022', kind: 'Document', note: 'Supplied by Birch, not yet confirmed', tone: 'warning' as Tone },
  { name: 'Lena Park, DOT bridge engineer', kind: 'Interview', note: 'On the record, 42 min', tone: 'accent' as Tone },
  { name: 'Mayor’s office briefing', kind: 'Statement', note: '9:30 am, repair timeline', tone: 'neutral' as Tone },
]

export type InboxItem = { id: string; task: string; story: string; status: string; dot: Tone; agent: string; agentTone: Tone; risk: 'Low' | 'Med' | 'High'; owners: string[]; waiting: string; desk: string; to: string; state: 'waiting' | 'progress' | 'done' }
const w = (state: InboxItem['state'], i: number, task: string, story: string, status: string, dot: Tone, agent: string, agentTone: Tone, risk: InboxItem['risk'], owners: string, waiting: string, desk: string, to: string): InboxItem =>
  ({ id: `${state}-${i}`, state, task, story, status, dot, agent, agentTone, risk, owners: owners.split(','), waiting, desk, to })
const FC = ['Fact-checker', 'success'] as const, CO = ['Corrections', 'agent'] as const, TR = ['Transcriber', 'accent'] as const, MO = ['Monitor', 'accent'] as const, RE = ['Records', 'agent'] as const
export const initialInbox: InboxItem[] = [
  w('waiting', 1, 'Publish 3 verified claims', 'Bridge closures', '1 of 2 approvals', 'warning', ...FC, 'Low', 'MK,JO', '2m', 'Metro', '/stories/MET-142'),
  w('waiting', 2, 'Approve correction note', 'Council budget vote', 'Needs you', 'warning', ...CO, 'Med', 'MK', '9m', 'Metro', '/stories/MET-139'),
  w('waiting', 3, 'Review transcript highlights', 'Interview · Dr. Ana Ruiz', 'Ready', 'success', ...TR, 'Low', 'SL', '14m', 'Climate', '/interview'),
  w('waiting', 4, 'Confirm new filing is newsworthy', 'Port authority watch', 'Draft alert', 'accent', ...MO, 'Med', 'RA,MK', '31m', 'Investigations', '/monitors'),
  w('waiting', 5, 'Send FOIA follow-up', 'Water contracts', 'Waiting on you', 'warning', ...RE, 'High', 'DT', '1h', 'Investigations', '/stories/INV-031'),
  w('progress', 1, 'Transcribing Cllr. Ruiz interview', 'Bridge closures', '64% done', 'accent', ...TR, 'Low', 'MK', '4m', 'Metro', '/agents/transcriber'),
  w('progress', 2, 'Checking crossing counts', 'Bridge closures', 'Running', 'accent', ...FC, 'Low', 'SL', '6m', 'Metro', '/agents/fact-checker'),
  w('progress', 3, 'Comparing contract awards', 'Water contracts', 'Running', 'accent', ...RE, 'Med', 'DT', '12m', 'Investigations', '/stories/INV-031'),
  w('progress', 4, 'Watching DOT bridge notices', 'DOT bridge notices', 'Watching', 'success', ...MO, 'Low', 'MK', '20m', 'Metro', '/monitors'),
  w('progress', 5, 'Reconciling station readings', 'Heat records', 'Running', 'accent', ...FC, 'Low', 'SL', '26m', 'Climate', '/stories/CLI-077'),
  w('progress', 6, 'Reading billing filings', 'Hospital billing errors', 'Running', 'accent', ...RE, 'Med', 'DT', '40m', 'Investigations', '/stories/INV-027'),
  w('progress', 7, 'Checking debate quotes', 'Debate fact check', 'Running', 'accent', ...FC, 'Low', 'RA', '1h', 'Politics', '/stories/POL-205'),
  w('progress', 8, 'Drafting zoning map correction', 'Zoning map', 'With copy desk', 'warning', ...CO, 'Med', 'JO', '2h', 'Metro', '/planning'),
  ...([
    ['Verified library hours', 'Library hours', FC, 'MK', 'Metro'], ['Filed school board transcript', 'School board', TR, 'JO', 'Metro'],
    ['Logged berth fee change', 'Port authority watch', MO, 'JO', 'Investigations'], ['Sent records request', 'Terminal B', RE, 'DT', 'Investigations'],
    ['Checked flood map totals', 'Flood map update', FC, 'SL', 'Climate'], ['Corrected photo caption', 'Parade photos', CO, 'MK', 'Metro'],
    ['Transcribed council hearing', 'Council budget vote', TR, 'MK', 'Metro'], ['Closed duplicate alert', 'City council agendas', MO, 'RA', 'Politics'],
    ['Verified turnout figures', 'March primary', FC, 'RA', 'Politics'], ['Matched snow plan costs', 'Snow plan', FC, 'JO', 'Metro'],
    ['Filed river sampling data', 'River smell', RE, 'SL', 'Climate'], ['Checked bike lane mileage', 'Bike lane pilot', FC, 'MK', 'Metro'],
    ['Updated spelling of a name', 'Night market', CO, 'JO', 'Metro'], ['Transcribed voicemail tip', 'Water contracts', TR, 'DT', 'Investigations'],
  ] as const).map(([task, story, ag, who, desk], i) => w('done', i + 1, task, story, 'Done', 'success', ag[0], ag[1], 'Low', who, `${i + 1}h`, desk, '/stories')),
]

export type Monitor = { id: string; name: string; hint: string; url: string; every: string; notify: string; fresh: number; checked: string; tone: Tone; paused: boolean; checks: number; doc?: string; before?: string; removed?: string; added?: string; note?: string; history: [string, string, string, Tone?][] }
const calm: Monitor['history'] = [['Dec 19', 'Routine check, page unchanged', 'No changes'], ['Dec 16', 'New document posted', 'Reviewed', 'success']]
export const initialMonitors: Monitor[] = [
  { id: 'port', name: 'Port authority watch', hint: 'Lease filings · board minutes', url: 'portauthority.gov/filings', every: 'Every 15 min', notify: 'Investigations', fresh: 2, checked: 'Changed 31 min ago', tone: 'warning', paused: false, checks: 142,
    doc: 'LEASE AGREEMENT · PIER 7 · §4.2', before: 'The tenant shall maintain the premises in good repair ', removed: 'and shall not sublease without board approval.', added: 'and may sublease to affiliated entities without further approval.',
    note: 'the board loses its say over who can sublease Pier 7. This went through without a public vote.',
    history: [['Dec 19', 'Board minutes posted for Dec 12 meeting', 'No changes'], ['Dec 17', 'New filing: Terminal B maintenance contract', 'Added to Water contracts', 'accent'], ['Dec 11', 'Fee schedule amended, berth rates +4%', 'Became a story', 'success']] },
  { id: 'council', name: 'City council agendas', hint: 'Agendas · votes · amendments', url: 'council.gov/agendas', every: 'Every 30 min', notify: 'Metro', fresh: 0, checked: 'Checked 4 min ago', tone: 'success', paused: false, checks: 96, history: calm },
  { id: 'dot', name: 'DOT bridge notices', hint: 'Notices · inspection reports', url: 'dot.gov/bridges', every: 'Every 15 min', notify: 'Metro', fresh: 1, checked: 'Changed 2 h ago', tone: 'accent', paused: false, checks: 131,
    doc: 'NOTICE #2291 · EASTBANK CROSSING', before: 'The crossing will remain closed to all traffic ', removed: 'until further notice.', added: 'for an estimated six weeks from December 16.', note: 'DOT now gives a repair window. It matches the timeline from the mayor’s office.', history: calm },
  { id: 'water', name: 'Water contract awards', hint: 'Procurement portal', url: 'procurement.city.gov/water', every: 'Hourly', notify: 'Investigations', fresh: 0, checked: 'Checked 12 min ago', tone: 'success', paused: false, checks: 58, history: calm },
  { id: 'hospital', name: 'Hospital billing filings', hint: 'State health dept.', url: 'health.state.gov/filings', every: 'Daily', notify: 'Investigations', fresh: 0, checked: 'Checked 1 h ago', tone: 'success', paused: false, checks: 20, history: calm },
  { id: 'zoning', name: 'Zoning appeals', hint: 'Appeals board calendar', url: 'zoning.city.gov/appeals', every: 'Daily', notify: 'Metro', fresh: 0, checked: 'Paused Dec 9', tone: 'success', paused: true, checks: 8, history: calm },
  { id: 'ferry', name: 'Ferry timetable', hint: 'Service changes', url: 'ferries.gov/timetable', every: 'Hourly', notify: 'Metro', fresh: 0, checked: 'Paused Dec 2', tone: 'success', paused: true, checks: 12, history: calm },
]

export type CalEvent = { id: string; title: string; week: number | 'all'; day: number; start: number; end: number; tone: Tone }
const e = (title: string, day: number, start: number, end: number, tone: Tone, week: number | 'all' = 0): CalEvent => ({ id: `${title}-${day}`, title, day, start, end, tone, week })
export const initialEvents: CalEvent[] = [
  ...[0, 1, 2, 3, 4].map((d) => e('Morning budget', d, 9, 9.5, 'neutral', 'all')),
  e('Interview: port director', 0, 10.5, 12, 'agent'), e('Data desk sync', 0, 14, 15, 'success'), e('Source call: L. Brandt', 1, 11, 12, 'warning'),
  e('Bridge closures: reporting', 1, 13, 15, 'accent'), e('Legal review: FOIA', 2, 10, 11, 'danger'), e('Photo assignment, Pier 9', 2, 13.5, 14.5, 'success'),
  e('Council hearing (livestream)', 3, 11, 13, 'warning'), e('Edit: ferry fares', 3, 14, 15, 'accent'), e('Interview: Cllr. Ruiz', 4, 10.5, 11.5, 'agent'), e('Bridge closures: final edit', 4, 12.5, 14, 'danger'),
]
export type Task = { id: string; title: string; hint: string; tone: Tone; left: number; done?: boolean }
export const initialTasks: Task[] = [
  { id: 't1', title: 'Bridge closures: final edit', hint: 'Today · 3h left', tone: 'danger', left: 75 },
  { id: 't2', title: 'Port authority FOIA reply', hint: 'Mon 23 · 2d left', tone: 'warning', left: 45 },
  { id: 't3', title: 'Council budget explainer', hint: 'Tue 24 · 4d left', tone: 'accent', left: 22 },
]
export const initialOverdue = [
  { id: 'o1', title: 'Ferry fares sidebar', desk: 'Metro', who: 'Jun Ortiz', due: 'Dec 18' },
  { id: 'o2', title: 'School board transcript', desk: 'Education', who: 'Transcriber', due: 'Dec 17' },
  { id: 'o3', title: 'Correction: zoning map', desk: 'Data', who: 'Sam Lee', due: 'Dec 16' },
  { id: 'o4', title: 'Parade photo captions', desk: 'Metro', who: 'Maya Kovač', due: 'Dec 14' },
]

export type Column = 'Pitched' | 'Reporting' | 'In edit' | 'Ready'
export const columns: { id: Column; tone: Tone }[] = [{ id: 'Pitched', tone: 'neutral' }, { id: 'Reporting', tone: 'accent' }, { id: 'In edit', tone: 'agent' }, { id: 'Ready', tone: 'success' }]
export type BoardCard = { id: string; col: Column; area: string; title: string; who: string; due: string; flag?: 'warning' | 'danger'; notes: number; tasks?: string; tag?: [string, Tone] }
export const initialCards: BoardCard[] = [
  { id: 'b1', col: 'Pitched', area: 'Follow-ups', title: 'Who pays for the detour buses?', who: 'JO', due: 'Dec 27', notes: 2, tasks: '0/3' },
  { id: 'b2', col: 'Pitched', area: 'Data', title: 'Map: every closed crossing since 2019', who: 'SL', due: 'Dec 30', flag: 'warning', notes: 1, tag: ['Data', 'success'] },
  { id: 'b3', col: 'Reporting', area: 'Main story', title: 'Commuter voices from the east side', who: 'MK', due: 'Today', flag: 'danger', notes: 6, tasks: '3/5' },
  { id: 'b4', col: 'Reporting', area: 'Records', title: 'City inspection reports, 2021–2026', who: 'SL', due: 'Dec 22', flag: 'warning', notes: 3, tag: ['FOIA', 'warning'] },
  { id: 'b5', col: 'Reporting', area: 'Interviews', title: 'Interview: port director (transcript)', who: 'AI', due: 'Transcribing', notes: 0, tasks: '1/2' },
  { id: 'b6', col: 'In edit', area: 'Main story', title: 'Bridge closures leave east side commuters stranded', who: 'MK', due: 'Today', flag: 'danger', notes: 12, tasks: '5/6', tag: ['All sourced', 'success'] },
  { id: 'b7', col: 'In edit', area: 'Sidebar', title: 'Ferry fares sidebar', who: 'JO', due: 'Dec 18', flag: 'danger', notes: 5, tasks: '2/3' },
  { id: 'b8', col: 'In edit', area: 'Explainer', title: 'Explainer: the three fastest routes across', who: 'JO', due: 'Dec 21', flag: 'warning', notes: 4, tasks: '2/4' },
  { id: 'b9', col: 'Ready', area: 'Photo', title: 'Gallery: the queue at Pier 9', who: 'SL', due: 'Dec 20', notes: 1, tag: ['Photo', 'accent'] },
]

export type Source = { id: string; name: string; beat: string; trust: string; tone: Tone; img?: string; color?: string; since: string; stories: number; signal: string; meet: string; best: string; by: string; last: string; notes: string; linked: [string, string][] }
export const initialSources: Source[] = [
  { id: 'harbor', name: 'Harbor', beat: 'Port & shipping', trust: 'High trust', tone: 'success', img: '/img/h-9b8eac74.jpg', since: 'March 2023', stories: 14, signal: '(555) 010-4821', meet: 'Café on Dock St.', best: 'Weekday mornings', by: 'Jun Ortiz', last: 'Dec 18', notes: 'Flagged the Pier 7 sublease change two weeks before it was filed. Wants nothing printed that could identify their shift pattern.', linked: [['INV-029', 'Drafting'], ['INV-018', 'Published Oct 2']] },
  { id: 'lantern', name: 'Lantern', beat: 'City hall', trust: 'Medium', tone: 'warning', color: 'var(--bg-inverse)', since: 'June 2025', stories: 3, signal: '(555) 010-1177', meet: 'Phone only', best: 'After 6 pm', by: 'Ravi Anand', last: 'Dec 12', notes: 'Good on procedure, less reliable on motives. Always find a second source.', linked: [['MET-139', 'Drafting']] },
  { id: 'birch', name: 'Birch', beat: 'DOT engineering', trust: 'High trust', tone: 'success', img: '/img/h-40904f6b.jpg', since: 'January 2024', stories: 6, signal: '(555) 010-9034', meet: 'Riverside park', best: 'Lunch hour', by: 'Maya Kovač', last: 'Dec 19', notes: 'Supplied the 2022 inspection memo. Do not quote the memo directly until DOT confirms it.', linked: [['MET-142', 'In review']] },
  { id: 'quill', name: 'Quill', beat: 'Hospital admin', trust: 'New', tone: 'accent', img: '/img/h-587be97c.png', since: 'December 2026', stories: 0, signal: '(555) 010-2260', meet: 'Not agreed yet', best: 'Weekends', by: 'Not verified', last: 'Dec 20', notes: 'First contact through the tip line. Identity still to be confirmed.', linked: [['INV-027', 'In review']] },
  { id: 'meridian', name: 'Meridian', beat: 'Water utility', trust: 'Medium', tone: 'warning', color: 'var(--danger)', since: 'August 2025', stories: 2, signal: '(555) 010-7715', meet: 'Encrypted email', best: 'Any time', by: 'Dana Tran', last: 'Dec 9', notes: 'Has access to tender scoring sheets. Nervous about being on calls.', linked: [['INV-031', 'In review']] },
]

export type Member = { who: string; name: string; email: string; role: string; desks: string[]; last: string; pending?: boolean }
export const initialMembers: Member[] = [
  { who: 'MK', name: 'Maya Kovač', email: 'maya@northbeam.news', role: 'Owner', desks: ['Metro'], last: 'Now' },
  { who: 'JO', name: 'Jun Ortiz', email: 'jun@northbeam.news', role: 'Editor', desks: ['Metro', 'Politics'], last: '5 min ago' },
  { who: 'DT', name: 'Dana Tran', email: 'dana@northbeam.news', role: 'Editor', desks: ['Investigations'], last: '1 h ago' },
  { who: 'SL', name: 'Sofia Lind', email: 'sofia@northbeam.news', role: 'Reporter', desks: ['Climate'], last: '2 h ago' },
  { who: 'RA', name: 'Ravi Anand', email: 'ravi@northbeam.news', role: 'Reporter', desks: ['Politics'], last: 'Yesterday' },
  { who: 'EB', name: 'Elena Brook', email: 'elena@northbeam.news', role: 'Viewer', desks: ['All desks'], last: 'Dec 14' },
  { who: 'TW', name: 'theo@northbeam.news', email: 'Invited by Maya Kovač', role: 'Reporter', desks: ['Metro'], last: 'Sent Dec 18', pending: true },
  { who: 'IN', name: 'ines@northbeam.news', email: 'Invited by Jun Ortiz', role: 'Viewer', desks: ['All desks'], last: 'Sent Dec 17', pending: true },
]
export const agentGradients: Record<string, string> = { 'fact-checker': '#a2ffdd,#81d8ff', transcriber: '#ffd8af,#ffbac6', 'port-watch': '#b1d4ff,#caacff', 'morning-brief': '#ebd3ff,#ffc9e3' }
export const agentNames: Record<string, string> = { 'fact-checker': 'Fact-checker', transcriber: 'Transcriber', 'port-watch': 'Port watch', 'morning-brief': 'Morning brief' }
