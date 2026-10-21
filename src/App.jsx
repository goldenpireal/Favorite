import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useSession } from './lib/useSession'
import { supabase } from './lib/supabase'
import Nav from './components/Nav'
import Landing from './screens/Landing'
import Compose from './screens/Compose'
import Inbox from './screens/Inbox'
import Favorites from './screens/Favorites'
import Admin from './screens/Admin'
import Queue from './screens/Queue'
import Chats from './screens/Chats'
import ChatThread from './screens/ChatThread'

export default function App() {
  const session = useSession()
  if (session === undefined) return <p className="center">…</p>
  if (!session) return <Landing />

  return (
    <BrowserRouter>
      <Nav onSignOut={() => supabase.auth.signOut()} />
      <Routes>
        <Route path="/" element={<Compose />} />
        <Route path="/inbox" element={<Inbox />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/queue" element={<Queue />} />
        <Route path="*" element={<Navigate to="/" />} />
        <Route path="/chats" element={<Chats />} />
        <Route path="/chat/:targetId" element={<ChatThread />} />
      </Routes>
    </BrowserRouter>
  )
}