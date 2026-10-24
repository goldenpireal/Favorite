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
import Privacy from './screens/Privacy'
import Settings from './screens/Settings'
import FeedbackWidget from './components/FeedbackWidget' 
import AdminRoute from './components/AdminRoute'
import Terms from './screens/Terms'

export default function App() {
  const session = useSession()

  if (session === undefined) return <p className="center">…</p>

  return (
    <BrowserRouter>
      {!session ? (
        /* NOT LOGGED IN ROUTES */
        <Routes>
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<Landing />} />
        </Routes>
      ) : (
        /* LOGGED IN ROUTES */
        <>
          <Nav onSignOut={() => supabase.auth.signOut()} />
          <FeedbackWidget />
          <Routes>
            <Route path="/" element={<Compose />} />
            <Route path="/inbox" element={<Inbox />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/queue" element={<Queue />} />
            <Route path="/chats" element={<Chats />} />
            <Route path="/chat/:targetId" element={<ChatThread />} />
            
            {/* ONLY ONE ADMIN ROUTE, AND IT IS PROTECTED */}
            <Route path="/admin" element={
              <AdminRoute>
                <Admin />
              </AdminRoute>
            } />
            
            <Route path="/settings" element={<Settings />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} /> 
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </>
      )}
    </BrowserRouter>
  )
}