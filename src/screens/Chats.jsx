import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Chats() {
  const [requests, setRequests] = useState([])
  const [accepted, setAccepted] = useState([])
  const [nicknames, setNicknames] = useState({})
  const [lastMessages, setLastMessages] = useState({})
  const [myId, setMyId] = useState(null)
  const navigate = useNavigate()

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setMyId(user.id)

    // 1. Fetch Requests
    const { data: reqData } = await supabase.from('dm_requests').select('*').eq('stage', 'preset')
    const pending = reqData?.filter(r => r.status === 'pending' && r.target_id === user.id) || []
    const active = reqData?.filter(r => r.status === 'accepted') || []

    // 2. Fetch Nicknames
    const { data: nData } = await supabase.from('nicknames').select('target_id, name')
    const nMap = {}
    if (nData) nData.forEach(n => { nMap[n.target_id] = n.name })

    // 3. Fetch Last Messages for these conversations
    const { data: msgData } = await supabase
      .from('dm_messages')
      .select('*')
      .or(`pair_a.eq.${user.id},pair_b.eq.${user.id}`)
      .order('created_at', { ascending: false })

    const lastMsgMap = {}
    if (msgData) {
      msgData.forEach(m => {
        const otherId = m.pair_a === user.id ? m.pair_b : m.pair_a
        // Since it's ordered descending, the first one we see is the latest
        if (!lastMsgMap[otherId]) {
          lastMsgMap[otherId] = m
        }
      })
    }

    setRequests(pending)
    setAccepted(active)
    setNicknames(nMap)
    setLastMessages(lastMsgMap)
  }

  useEffect(() => { load() }, [])

  const respond = async (id, accept) => {
    const { error } = await supabase.rpc('respond_dm', { p_request_id: id, p_accept: accept })
    if (error) return alert(error.message)
    load()
  }

  return (
    <main className="pad">
      <h2>Chats</h2>

      {requests.length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ color: 'var(--accent)', marginBottom: '1rem' }}>Pending Requests</h3>
          {requests.map(r => {
            const otherId = r.pair_a === myId ? r.pair_b : r.pair_a
            const name = nicknames[otherId] || 'someone'
            return (
              <div key={r.id} className="card">
                <p>
                  <strong>{name}</strong> wants to {r.stage === 'free' ? 'unlock Free Text' : 'start messaging'}.
                </p>
                <div className="row" style={{ justifyContent: 'flex-start', gap: '1rem', marginTop: '15px' }}>
                  <button onClick={() => respond(r.id, true)}>Accept</button>
                  <button className="ghost danger" onClick={() => respond(r.id, false)}>Decline</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <h3 style={{ marginBottom: '1rem' }}>Conversations</h3>
      {accepted.length === 0 && <p className="muted">No active conversations.</p>}
      
      {accepted.map(r => {
        const otherId = r.pair_a === myId ? r.pair_b : r.pair_a
        const name = nicknames[otherId] || 'someone'
        const lastMsg = lastMessages[otherId]

        return (
          <div key={r.id} className="card" style={{ cursor: 'pointer' }} onClick={() => navigate(`/chat/${otherId}`)}>
            <div className="row" style={{ alignItems: 'flex-start' }}>
              <strong>{name}</strong>
              
              {/* Unread indicator dot */}
              {lastMsg && !lastMsg.is_read && lastMsg.sender_id !== myId && (
                <span className="inbox-dot" style={{ marginTop: '6px' }} />
              )}
            </div>
            
            {/* Last Message Snippet */}
            <p className="muted" style={{ 
              marginTop: '5px', 
              fontSize: '0.85rem', 
              whiteSpace: 'nowrap', 
              overflow: 'hidden', 
              textOverflow: 'ellipsis',
              fontWeight: lastMsg && !lastMsg.is_read && lastMsg.sender_id !== myId ? '600' : '400',
              color: lastMsg && !lastMsg.is_read && lastMsg.sender_id !== myId ? '#ffffff' : 'var(--muted)'
            }}>
              {lastMsg 
                ? `${lastMsg.sender_id === myId ? 'You: ' : ''}${lastMsg.body}` 
                : 'No messages yet'}
            </p>
          </div>
        )
      })}
    </main>
  )
}