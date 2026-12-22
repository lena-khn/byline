import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import * as d from './data'
import { Icon } from './components/ui'

type Toast = { id: number; text: string; info?: boolean; action?: { label: string; run: () => void } }
type Modal = null | 'story' | 'invite' | 'search'

let nextId = 1
export const uid = (prefix: string) => `${prefix}-${nextId++}`

function useAppState() {
  const [stories, setStories] = useState(d.initialStories)
  const [claims, setClaims] = useState(d.initialClaims)
  const [approved, setApproved] = useState(false)
  const [inbox, setInbox] = useState(d.initialInbox)
  const [monitors, setMonitors] = useState(d.initialMonitors)
  const [events, setEvents] = useState(d.initialEvents)
  const [tasks, setTasks] = useState(d.initialTasks)
  const [overdue, setOverdue] = useState(d.initialOverdue)
  const [cards, setCards] = useState(d.initialCards)
  const [sources, setSources] = useState(d.initialSources)
  const [members, setMembers] = useState(d.initialMembers)
  const [plan, setPlan] = useState<'Freelance' | 'Desk' | 'Newsroom'>('Desk')
  const [modal, setModal] = useState<Modal>(null)
  const [toasts, setToasts] = useState<Toast[]>([])

  const toast = useCallback((text: string, opts: Omit<Toast, 'id' | 'text'> = {}) => {
    const id = nextId++
    setToasts((all) => [...all.slice(-2), { id, text, ...opts }])
    setTimeout(() => setToasts((all) => all.filter((t) => t.id !== id)), opts.action ? 7000 : 4000)
  }, [])

  /** For actions that need a real service this front end does not have yet. */
  const notConnected = useCallback((what: string) => toast(`${what} isn’t connected yet`, { info: true }), [toast])

  const addStory = useCallback((title: string, desk = 'Metro', deck?: string) => {
    const id = `${desk.slice(0, 3).toUpperCase()}-${200 + nextId++}`
    const story: d.Story = { id, title, desk, deck, status: 'Draft', priority: 'Medium', formats: ['Web'], when: 'Just now', who: 'MK', editor: 'JO' }
    setStories((all) => [story, ...all])
    return story
  }, [])
  const addTask = useCallback((title: string) => {
    setTasks((all) => [...all, { id: uid('task'), title, hint: 'No date yet', tone: 'neutral', left: 0 }])
    toast('Added to your tasks')
  }, [toast])
  const verifySupported = useCallback(() => {
    const before = claims
    setClaims((all) => all.map((c) => (c.verdict === 'Supported' ? { ...c, verified: true } : c)))
    setApproved(true)
    setInbox((all) => all.map((i) => (i.id === 'waiting-1' ? { ...i, state: 'done', status: 'Done', dot: 'success' } : i)))
    toast('3 claims marked verified', { action: { label: 'Undo', run: () => { setClaims(before); setApproved(false); setInbox((all) => all.map((i) => (i.id === 'waiting-1' ? d.initialInbox[0] : i))) } } })
  }, [claims, toast])
  const copyLink = useCallback(() => {
    navigator.clipboard.writeText(location.href).then(() => toast('Link copied'), () => toast('Couldn’t copy the link', { info: true }))
  }, [toast])

  return { stories, setStories, claims, setClaims, approved, setApproved, inbox, setInbox, monitors, setMonitors, events, setEvents, tasks, setTasks, overdue, setOverdue, cards, setCards, sources, setSources, members, setMembers, plan, setPlan, modal, setModal, toasts, setToasts, toast, notConnected, addStory, addTask, verifySupported, copyLink }
}

const Ctx = createContext<ReturnType<typeof useAppState> | null>(null)
export function AppProvider({ children }: { children: ReactNode }) {
  const app = useAppState()
  return (
    <Ctx.Provider value={app}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {app.toasts.map((t) => (
          <div className="toast" key={t.id}>
            <span className={`toast-ico${t.info ? ' info' : ''}`}><Icon name={t.info ? 'link' : 'check'} size={11} /></span>
            {t.text}
            {t.action && <button type="button" onClick={() => { t.action!.run(); app.setToasts((all) => all.filter((x) => x.id !== t.id)) }}>{t.action.label}</button>}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}
export const useApp = () => useContext(Ctx)!
export const useWaiting = () => { const { inbox } = useApp(); return useMemo(() => inbox.filter((i) => i.state === 'waiting').length, [inbox]) }
