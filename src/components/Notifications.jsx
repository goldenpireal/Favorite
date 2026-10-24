import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import NicknamePrompt from './NicknamePrompt'

export default function Notifications({ close }) {
  const [notifs, setNotifs] = useState([])
  const [nicknames, setNicknames] = useState({})
  const [promptTarget, setPromptTarget] = useState(null)

  const load = async () => {
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .is('read_at', null)
      .order('created_at', { ascending: false })
    setNotifs(data ?? [])

    // Fetch nicknames to show the right name in notifications
    const { data: nData } = await supabase.from('nicknames').select('target_id, name')
    const nMap = {}
    if (nData) nData.forEach(n => { nMap[n.target_id] = n.name })
    setNicknames(nMap)
  }

  useEffect(() => { load() }, [])

  const markRead = async (id) => {
    await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', id)
    load()
  }

  const handleName = (notif) => {
    if (notif.type === 'favorited' && notif.payload?.target_id) {
      setPromptTarget(notif.payload.target_id)
    }
  }

  if (notifs.length === 0) return <p className="muted" style={{ textAlign: 'center' }}>No new notifications.</p>

  return (
    <div>
      <h3 style={{ marginBottom: '15px' }}>Notifications</h3>
      {notifs.map((n) => {
        const fId = n.payload?.target_id; // For 'favorited'
        const rId = n.payload?.receiver_id; // For 'delivered'
        
        // Check if we have a name for them
        const fName = fId && nicknames[fId] ? nicknames[fId] : null;
        const rName = rId && nicknames[rId] ? nicknames[rId] : null;

        return (
          <div key={n.id} style={{ marginBottom: '15px', borderBottom: '1px solid #232633', paddingBottom: '10px' }}>
            
            {n.type === 'delivered' && (
              <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem' }}>
                {rName ? `${rName} has received your message.` : 'Your message reached a stranger.'}
              </p>
            )}
            
            {n.type === 'favorited' && (
              <div>
                <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem' }}>
                  {fName ? `${fName} favorited your message!` : 'Someone favorited your message!'}
                </p>
                {/* Only show the button if we DON'T have a name yet */}
                {!fName && (
                  <button onClick={() => handleName(n)} style={{ padding: '4px 8px', fontSize: '0.8rem' }}>
                    Name them
                  </button>
                )}
              </div>
            )}

              {n.type === 'dm_accepted' && (
              <div>
                <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem' }}>
                  <strong>{n.payload?.target_id ? nicknames[n.payload.target_id] || 'Someone' : 'Someone'}</strong> accepted your chat request!
                </p>
                <button onClick={() => { 
                  if (close) close(); 
                  window.location.href = `/chat/${n.payload.target_id}`; 
                }} style={{ padding: '4px 8px', fontSize: '0.8rem' }}>
                  Open Chat
                </button>
              </div>
            )} 
            
            {n.type === 'undelivered' && <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem' }}>Your message drifted away undelivered.</p>}
            
            <button className="ghost" onClick={() => markRead(n.id)} style={{ fontSize: '0.8rem', marginTop: '10px' }}>
              Dismiss
            </button>
          </div>
        )
      })}

      {promptTarget && (
        <NicknamePrompt
          targetId={promptTarget}
          onDone={() => { 
            const activeNotif = notifs.find(n => n.payload?.target_id === promptTarget);
            if (activeNotif) markRead(activeNotif.id);
            setPromptTarget(null); 
            load(); 
            if (close) close(); 
          }}
        />
      )}
    </div>
  )
}