import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Shell from './components/Shell'
import Landing from './screens/Landing'
import { Onboarding, SignIn } from './screens/Entry'
import Home from './screens/Home'
import Inbox from './screens/Inbox'
import Stories from './screens/Stories'
import Story from './screens/Story'
import Agent from './screens/Agent'
import Flow from './screens/Flow'
import Skill from './screens/Skill'
import Interview from './screens/Interview'
import Monitors from './screens/Monitors'
import Calendar from './screens/Calendar'
import Board from './screens/Board'
import Vault from './screens/Vault'
import Settings from './screens/Settings'

const titles: [RegExp, string][] = [[/^\/home/, 'Home'], [/^\/inbox/, 'Inbox'], [/^\/stories/, 'Stories'], [/^\/agents/, 'Agents'], [/^\/interview/, 'Interview'], [/^\/monitors/, 'Monitors'], [/^\/planning/, 'Planning'], [/^\/vault/, 'Source vault'], [/^\/settings/, 'Settings'], [/^\/signin/, 'Sign in'], [/^\/onboarding/, 'Set up your newsroom']]

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    const t = titles.find(([re]) => re.test(pathname))
    document.title = t ? `${t[1]} · Byline` : 'Byline · The newsroom workspace that checks its work'
  }, [pathname])
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/signin" element={<SignIn />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route element={<Shell />}>
        <Route path="/home" element={<Home />} />
        <Route path="/inbox" element={<Inbox />} />
        <Route path="/stories" element={<Stories />} />
        <Route path="/stories/:id" element={<Story />} />
        <Route path="/agents" element={<Navigate to="/agents/fact-checker" replace />} />
        <Route path="/agents/transcriber" element={<Flow />} />
        <Route path="/agents/:id" element={<Agent />} />
        <Route path="/agents/:id/skills/:skill" element={<Skill />} />
        <Route path="/interview" element={<Interview />} />
        <Route path="/monitors" element={<Monitors />} />
        <Route path="/planning" element={<Calendar />} />
        <Route path="/planning/:view" element={<Board />} />
        <Route path="/vault" element={<Vault />} />
        <Route path="/settings" element={<Navigate to="/settings/general" replace />} />
        <Route path="/settings/:section" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
