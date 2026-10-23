import { useEffect, useState, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import ConfirmModal from '../components/ConfirmModal'

const PRESET_MESSAGES = [
  "hey", "how are you?", "how was your day?", "I am very happy today", 
  "I am feeling a bit down", "haha that's funny", "I gotta go, talk later"
];

export default function ChatThread() {
  const { targetId } = useParams()
  const [messages, setMessages] = useState([])
  const [targetName, setTargetName] = useState('someone')
  const [myId, setMyId] = useState(null)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)
  const [bondScore, setBondScore] = useState(0)
  const [freeReq, setFreeReq] = useState(null)
  const [requesting, setRequesting] = useState(false)
  const [freeInput, setFreeInput] = useState('')
  
  // Delete confirmation state
  const [confirm, setConfirm] = useState({ isOpen: false, messageId: null })

  const messagesEndRef = useRef(null)

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setMyId(user.id)

    const pair_a = user.id < targetId ? user.id : targetId
    const pair_b = user.id < targetId ? targetId : user.id

    const { data: nData } = await supabase.from('nicknames').select('name').eq('target_id', targetId).single()
    if (nData) setTargetName(nData.name)

    const { data: bData } = await supabase.from('bonds').select('score').eq('user_a', pair_a).eq('user_b', pair_b).single()
    if (bData) setBondScore(bData.score)

    const { data: reqData } = await supabase.from('dm_requests').select('*').eq('pair_a', pair_a).eq('pair_b', pair_b).eq('stage', 'free')
    if (reqData && reqData.length > 0) setFreeReq(reqData[0])
    else setFreeReq(null)

    const { data: msgData } = await supabase
      .from('dm_messages')
      .select('*')
      .eq('pair_a', pair_a)
      .eq('pair_b', pair_b)
      .order('created_at', { ascending: true })

    setMessages(msgData ?? [])
    await supabase.rpc('mark_messages_read', { p_target: targetId })
  }

  useEffect(() => {
    load()
    const interval = setInterval(load, 3000)
    return () => clearInterval(interval)
  }, [targetId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendPreset = async (text) => {
    setError('')
    const { error } = await supabase.rpc('send_preset_dm', { p_target: targetId, p_body: text })
    if (error) setError(error.message)
    else load()
  }

  const sendFree = async (e) => {
    e.preventDefault()
    if (!freeInput.trim()) return
    setError('')
    const { error } = await supabase.rpc('send_free_dm', { p_target: targetId, p_body: freeInput })
    if (error) setError(error.message)
    else { setFreeInput(''); load() }
  }

  const requestFreeText = async () => {
    setRequesting(true)
    const { error } = await supabase.rpc('request_dm', { p_target: targetId, p_stage: 'free' })
    setRequesting(false)
    
    if (error) {
      setError(error.message)
    } else {
      setShowSuccess(true) // <-- NEW: Trigger the success modal
      load()
    }
  }

  const respondFreeText = async (accept) => {
    if (!freeReq) return
    const { error } = await supabase.rpc('respond_dm', { p_request_id: freeReq.id, p_accept: accept })
    if (error) setError(error.message)
    else load()
  }

  // NEW: Delete message handler
  const executeDelete = async () => {
    if (!confirm.messageId) return
    const { error } = await supabase.rpc('delete_dm_message', { p_message_id: confirm.messageId })
    if (error) setError(error.message)
    else load()
  }

  const filteredPresets = PRESET_MESSAGES.filter(msg => msg.toLowerCase().includes(searchQuery.toLowerCase()))

  const isFreeAccepted = freeReq?.status === 'accepted'
  const isFreePending = freeReq?.status === 'pending'
  const isMyRequest = freeReq?.requester_id === myId

  return (
    <main className="pad chat-layout">
      
      <div className="row" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/chats" style={{ color: 'var(--text)', textDecoration: 'none', fontSize: '1.2rem' }}>←</Link>
          <h2 style={{ margin: 0 }}>{targetName}</h2>
        </div>
      </div>

      <div className="chat-messages">
        {messages.length === 0 && <p className="muted" style={{ textAlign: 'center', marginTop: '2rem' }}>No messages yet.</p>}
        
        {messages.map((m) => {
          const isMe = m.sender_id === myId
          return (
            <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', width: '100%' }}>
              
              <span style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '3px', marginLeft: '5px', marginRight: '5px' }}>
                {isMe ? 'You' : targetName}
              </span>
              
              {/* UPDATED: Wrapped bubble in message-row to allow hovering over the delete button */}
              <div className={`message-row ${isMe ? 'is-me' : ''}`}>
                <div className={`bubble ${isMe ? 'bubble-sent' : 'bubble-received'}`}>
                  {m.body}
                </div>
                
                {/* Show Trash Icon only on your own messages */}
                {isMe && (
                  <button 
                    className="delete-msg-btn" 
                    onClick={() => setConfirm({ isOpen: true, messageId: m.id })}
                    title="Delete message"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                  </button>
                )}
              </div>
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        {error && <p className="err" style={{ marginBottom: '10px' }}>{error}</p>}

        {isFreeAccepted ? (
          <form onSubmit={sendFree} style={{ display: 'flex', gap: '10px' }}>
            <input 
              type="text" placeholder="Type your message..." value={freeInput} onChange={(e) => setFreeInput(e.target.value)}
              style={{ flex: 1, padding: '0.8rem 1.2rem', borderRadius: '999px' }}
            />
            <button type="submit" disabled={!freeInput.trim()}>Send</button>
          </form>
        ) : (
          <>
            {isFreePending && (
              <div style={{ textAlign: 'center', marginBottom: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                {isMyRequest ? (
                  <p className="muted" style={{ margin: 0 }}>Waiting for them to accept Free Text...</p>
                ) : (
                  <div>
                    <p className="warn" style={{ margin: '0 0 10px 0' }}>They want to unlock Free Text!</p>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                      <button onClick={() => respondFreeText(true)}>Accept</button>
                      <button className="ghost danger" onClick={() => respondFreeText(false)}>Decline</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {!isFreePending && bondScore > 120 && (
              <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                <p className="warn" style={{ marginBottom: '10px' }}>You reached Resonance! ✨</p>
                <button onClick={requestFreeText} disabled={requesting} style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
                  {requesting ? 'Requesting...' : 'Unlock Free Text'}
                </button>
              </div>
            )}

            <div className="row" style={{ marginBottom: '10px' }}>
              <p className="muted" style={{ fontSize: '0.8rem', margin: 0 }}>Preset messages only:</p>
              <input 
                type="text" placeholder="Search presets..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '200px', padding: '0.4rem 0.8rem', borderRadius: '999px', fontSize: '0.85rem' }}
              />
            </div>
            
            <div className="preset-pills">
              {filteredPresets.length === 0 && <p className="muted" style={{ fontSize: '0.85rem' }}>No presets match.</p>}
              {filteredPresets.map((preset) => (
                <button key={preset} className="ghost pill" onClick={() => { sendPreset(preset); setSearchQuery('') }}>
                  {preset}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Custom Modal for Deleting Messages */}
      <ConfirmModal 
        isOpen={confirm.isOpen}
        title="Delete Message"
        message="Are you sure you want to delete this message? It will be permanently removed for both of you."
        danger={true}
        hideCancel={false}
        onConfirm={executeDelete}
        onCancel={() => setConfirm({ isOpen: false, messageId: null })}
      />

            {/* NEW: Free Text Request Success Modal */}
      <ConfirmModal 
        isOpen={showSuccess}
        title="Request Sent"
        message="Your request to unlock Free Text has been sent! Waiting for them to accept."
        danger={false}
        hideCancel={true}
        onConfirm={() => setShowSuccess(false)}
        onCancel={() => setShowSuccess(false)}
      />

    </main>
  )
}