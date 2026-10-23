import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Notifications from './Notifications'

export default function Nav({ onSignOut }) {
  const [showNotifs, setShowNotifs] = useState(false)
  const [hasUnread, setHasUnread] = useState(false)
  const [unreadMessages, setUnreadMessages] = useState(0)
  const [queuedMessages, setQueuedMessages] = useState(0)
  const [pendingChats, setPendingChats] = useState(0)
  const [showLogo, setShowLogo] = useState(false) 
  
  const location = useLocation()
  
  // Reference to track clicks outside the bell
  const notifRef = useRef(null)

  // Click-away listener
  useEffect(() => {
    function handleClickOutside(event) {
      if (showNotifs && notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifs(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [showNotifs])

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

    // 3. Check Chats (Pending Requests + Unread Messages + Accepted Requests)
    if (location.pathname !== '/chats' && !location.pathname.startsWith('/chat/')) {
      const { data: pending } = await supabase.from('dm_requests').select('id').eq('target_id', user.id).eq('status', 'pending')
      const { data: unread } = await supabase.from('dm_messages').select('id').eq('is_read', false).neq('sender_id', user.id)
      
      // Check if any of YOUR sent requests were just accepted
      const { data: accepted } = await supabase
        .from('notifications')
        .select('id')
        .eq('user_id', user.id)
        .eq('type', 'dm_accepted')
        .is('read_at', null)

      const totalChatActivity = (pending?.length || 0) + (unread?.length || 0) + (accepted?.length || 0)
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
    <>
      <nav className="nav">
        <Link to="/" className="brand" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          {/* LOGO: Clicking the image opens the modal, clicking the text goes Home */}
          <div 
            className="logo-wrapper" 
            style={{ cursor: 'zoom-in' }}
            onClick={(e) => {
              e.preventDefault(); // Stops navigation to home
              e.stopPropagation();
              setShowLogo(true); // Opens the modal
            }}
          >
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

          {/* NEW: Settings Link */}
          <Link to="/settings" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
            Settings
          </Link>
          
          <div style={{ position: 'relative' }} ref={notifRef}>
            <button className="bell-btn" onClick={() => setShowNotifs(!showNotifs)}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
              </svg>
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

      {/* LOGO MODAL */}
      {showLogo && (
        <div className="overlay" onClick={() => setShowLogo(false)}>
          <div 
            className="modal" 
            onClick={(e) => e.stopPropagation()} 
            style={{ 
              maxWidth: '400px', 
              padding: '1.5rem', 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center',
              background: 'rgba(20, 22, 30, 0.95)'
            }}
          >
            <img 
              src="/logo.png" 
              alt="FAVS Logo Full" 
              style={{ 
                width: '100%', 
                borderRadius: '50%', 
                border: '2px solid rgba(255,255,255,0.1)',
                boxShadow: '0 0 50px rgba(255, 107, 107, 0.4)' // Coral glow
              }} 
            />
          </div>
        </div>
      )}
    </>
  )
}