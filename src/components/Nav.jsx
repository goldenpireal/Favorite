import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Notifications from './Notifications'

export default function Nav({ onSignOut }) {
  const [showNotifs, setShowNotifs] = useState(false)
  const [hasUnread, setHasUnread] = useState(false)
  const [unreadMessages, setUnreadMessages] = useState(0)
  const [queuedMessages, setQueuedMessages] = useState(0)
  const [pendingChats, setPendingChats] = useState(0)
  const location = useLocation()

  const checkUnreadNotifs = async () => {
    const { data } = await supabase.from('notifications').select('id').is('read_at', null)
    setHasUnread(data && data.length > 0)
  }

  const checkMessages = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // 1. Check Inbox (Unread Deliveries)
    if (location.pathname !== '/inbox') {
      const { data } = await supabase.from('deliveries').select('id').is('opened_at', null)
      setUnreadMessages(data ? data.length : 0)
    } else {
      setUnreadMessages(0)
    }

    // 2. Check Queue (Active Queued Messages)
    if (location.pathname !== '/queue') {
      const { data } = await supabase.from('messages').select('id').eq('status', 'queued')
      setQueuedMessages(data ? data.length : 0)
    } else {
      setQueuedMessages(0)
    }

    // 3. Check Chats (Pending Requests + Unread Messages)
    if (location.pathname !== '/chats' && !location.pathname.startsWith('/chat/')) {
      const { data: pending } = await supabase.from('dm_requests').select('id').eq('target_id', user.id).eq('status', 'pending')
      const { data: unread } = await supabase.from('dm_messages').select('id').eq('is_read', false).neq('sender_id', user.id)
      
      const totalChatActivity = (pending?.length || 0) + (unread?.length || 0)
      setPendingChats(totalChatActivity)
    } else {
      setPendingChats(0)
    }
  }

  useEffect(() => {
    checkUnreadNotifs()
    checkMessages()

    const interval = setInterval(() => {
      checkUnreadNotifs()
      checkMessages()
    }, 10000)

    return () => clearInterval(interval)
  }, [location.pathname]) 

  return (
    <nav className="nav">
      <Link to="/" className="brand" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        {/* The Image Logo */}
        <div className="logo-wrapper">
          <img src="/logo.png" alt="FAVS Logo" className="nav-logo" />
        </div>
        
        Favorite
      </Link>
      
      <div className="nav-right">
        <Link to="/chats" className="nav-link">
          Chats
          {pendingChats > 0 && <span className="inbox-dot" />}
        </Link>
        <Link to="/queue" className="nav-link">
          Queue
          {queuedMessages > 0 && <span className="inbox-dot" />}
        </Link>
        
        <Link to="/inbox" className="nav-link">
          Inbox
          {unreadMessages > 0 && <span className="inbox-dot" />}
        </Link>
        
        <Link to="/favorites">Favorites</Link>
        
        <div style={{ position: 'relative' }}>
          <button className="bell-btn" onClick={() => setShowNotifs(!showNotifs)}>
          <button className="bell-btn" onClick={() => setShowNotifs(!showNotifs)}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            {hasUnread && <span className="bell-dot" />}
          </button>            
            {hasUnread && <span className="bell-dot" />}
          </button>
          
          {showNotifs && (
            <div className="dropdown">
              <Notifications close={() => { setShowNotifs(false); checkUnreadNotifs(); }} />
            </div>
          )}
        </div>

        <button className="ghost" onClick={onSignOut}>Sign out</button>
      </div>
    </nav>
  )
}