import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import ConfirmModal from '../components/ConfirmModal'

const tier = (s) =>
  s > 120 ? 'resonance' :
  s >= 80 ? 'triple bond' :
  s >= 40 ? 'double bond' :
  s >= 20 ? 'single bond' :
  'bond breaking'

export default function Favorites() {
  const [bonds, setBonds] = useState([])
  const [nicknames, setNicknames] = useState({})
  const [blocks, setBlocks] = useState([])
  const [myId, setMyId] = useState(null)
  const [requestingId, setRequestingId] = useState(null)
  const [reportReason, setReportReason] = useState('')
  const [confirm, setConfirm] = useState({ isOpen: false, title: '', message: '', danger: false, hideCancel: false, action: null })

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setMyId(user.id)

    const { data: bData } = await supabase.from('bonds').select('user_a, user_b, score').order('score', { ascending: false })
    setBonds(bData ?? [])

    const { data: nData } = await supabase.from('nicknames').select('target_id, name')
    const nMap = {}
    if (nData) nData.forEach(n => { nMap[n.target_id] = n.name })
    setNicknames(nMap)

    const { data: blkData } = await supabase.from('blocks').select('blocked_id')
    setBlocks(blkData ?? [])
  }

  useEffect(() => { load() }, [])

  const confirmBlock = (targetId) => {
    setConfirm({
      isOpen: true,
      title: 'Block User',
      message: 'Are you sure? This will permanently sever the bond.',
      danger: true,
      hideCancel: false,
      action: async () => {
        const { error } = await supabase.rpc('block_user', { p_target: targetId })
        if (error) alert(error.message)
        load()
      }
    })
  }

  // NEW: Report function for Favorites tab
  const confirmReport = (targetId, name) => {
    setConfirm({
      isOpen: true,
      title: 'Report User',
      message: `Are you sure you want to report ${name}? They will be blocked immediately and an admin will review their account.`,
      danger: true,
      hideCancel: false,
      showInput: true,
      inputPlaceholder: "Why are you reporting them?",
      // THE FIX: Accept the reason from the modal
      action: async (reason) => {
        const { error } = await supabase.rpc('report_user', { 
          p_offender: targetId, 
          p_message: null, 
          p_reason: reason 
        })
        
        if (error) alert(error.message)
        else alert("Report submitted. The user has been blocked.")
        
        load()
      }
    })
  }

  const unblockUser = async (targetId) => {
    const { error } = await supabase.rpc('unblock_user', { p_target: targetId })
    if (error) return alert(error.message)
    load()
  }

  const confirmRequestDM = (targetId, name, stage) => {
    setConfirm({
      isOpen: true,
      title: stage === 'free' ? 'Request Free Text' : 'Request Chat',
      message: `Send a ${stage === 'free' ? 'free text' : 'direct message'} request to ${name}?`,
      danger: false,
      hideCancel: false,
      action: () => executeRequestDM(targetId, stage)
    })
  }

  const executeRequestDM = async (targetId, stage) => {
    setRequestingId(targetId)
    const { error } = await supabase.rpc('request_dm', { p_target: targetId, p_stage: stage })
    
    setRequestingId(null)

    if (error) {
      setConfirm({
        isOpen: true,
        title: 'Cannot Send Request',
        message: error.message,
        danger: true,
        hideCancel: true, // Only show the "Okay" button
        action: () => {}
      })
    } else {
      // NEW: Show success message
      setConfirm({
        isOpen: true,
        title: 'Request Sent',
        message: `Your request for ${stage === 'free' ? 'Free Text' : 'Preset Messages'} has been sent successfully. Waiting for them to accept.`,
        danger: false,
        hideCancel: true, // Only show the "Okay" button
        action: () => {}
      })
    }
  }

  return (
    <main className="pad">
      <h2>Your Favorites</h2>
      {bonds.length === 0 && <p className="muted">No bonds yet.</p>}
      
      {bonds.map((b) => {
        const otherId = b.user_a === myId ? b.user_b : b.user_a
        const name = nicknames[otherId] || 'someone'
        const bondTier = tier(b.score)

        return (
          <div key={`${b.user_a}-${b.user_b}`} className="card">
            <div className="row">
              <strong>{name}</strong>
              <span className="badge">{bondTier}</span>
            </div>
            {bondTier === 'bond breaking' && (
              <p className="warn">This bond is fading. Favorite their next message to keep them.</p>
            )}
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap' }}>
              {b.score >= 20 && b.score <= 120 && (
                <button 
                  className="ghost" 
                  style={{ fontSize: '0.8rem' }} 
                  onClick={() => confirmRequestDM(otherId, name, 'preset')}
                  disabled={requestingId === otherId}
                >
                  {requestingId === otherId ? 'Sending...' : 'Request Chat'}
                </button>
              )}

              {b.score > 120 && (
                <button 
                  className="ghost" 
                  style={{ fontSize: '0.8rem', borderColor: 'var(--accent)', color: 'var(--accent)' }} 
                  onClick={() => confirmRequestDM(otherId, name, 'free')}
                  disabled={requestingId === otherId}
                >
                  {requestingId === otherId ? 'Sending...' : 'Request Free Text ✨'}
                </button>
              )}
              
              {/* NEW: Report Button */}
              <button 
                className="ghost" 
                style={{ fontSize: '0.8rem', borderColor: 'var(--warn)', color: 'var(--warn)' }} 
                onClick={() => confirmReport(otherId, name)}
              >
                Report
              </button>

              <button className="ghost danger" style={{ fontSize: '0.8rem' }} onClick={() => confirmBlock(otherId)}>
                Block User
              </button>
            </div>
          </div>
        )
      })}

      {blocks.length > 0 && (
        <>
          <h3 style={{ marginTop: '2rem', color: 'var(--muted)' }}>Blocked Users</h3>
          {blocks.map((blk) => {
            const blockedName = nicknames[blk.blocked_id] || 'Blocked Stranger'
            return (
              <div key={blk.blocked_id} className="card" style={{ opacity: 0.7 }}>
                <div className="row">
                  <strong>{blockedName}</strong>
                </div>
                <button className="ghost" style={{ marginTop: '10px', fontSize: '0.8rem' }} onClick={() => unblockUser(blk.blocked_id)}>
                  Unblock
                </button>
              </div>
            )
          })}
        </>
      )}

<ConfirmModal 
  isOpen={confirm.isOpen}
  title={confirm.title}
  message={confirm.message}
  danger={confirm.danger}
  hideCancel={confirm.hideCancel}
  showInput={confirm.showInput}
  inputValue={confirm.inputValue}
  setInputValue={confirm.setInputValue}
  inputPlaceholder={confirm.inputPlaceholder}
  onConfirm={confirm.action}
  onCancel={() => { setConfirm({ ...confirm, isOpen: false }); setReportReason(''); }}
/>
    </main>
  )
}