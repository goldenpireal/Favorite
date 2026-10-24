import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom' // NEW: For the Open Chat button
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
  
  // NEW: Store DM requests to check the button states
  const [dmRequests, setDmRequests] = useState([])
  
  const [confirm, setConfirm] = useState({ isOpen: false, title: '', message: '', danger: false, hideCancel: false, action: null })
  const [renameModal, setRenameModal] = useState({ isOpen: false, targetId: null, currentName: '' })

  const navigate = useNavigate() // NEW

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

    // NEW: Fetch all DM requests involving the user
    const { data: reqData } = await supabase
      .from('dm_requests')
      .select('*')
      .or(`pair_a.eq.${user.id},pair_b.eq.${user.id}`)
    setDmRequests(reqData ?? [])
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

  const confirmReport = (targetId, name) => {
    setConfirm({
      isOpen: true,
      title: 'Report User',
      message: `Are you sure you want to report ${name}? They will be blocked immediately and an admin will review their account.`,
      danger: true,
      hideCancel: false,
      showInput: true,
      inputPlaceholder: "Why are you reporting them?",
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
        isOpen: true, title: 'Cannot Send Request', message: error.message, danger: true, hideCancel: true, action: () => {}
      })
    } else {
      setConfirm({
        isOpen: true, title: 'Request Sent', message: `Your request for ${stage === 'free' ? 'Free Text' : 'Preset Messages'} has been sent successfully.`, danger: false, hideCancel: true, action: () => {}
      })
      load() // Refresh to show the "Pending..." button
    }
  }

  const handleRename = async (newName) => {
    if (!newName || !newName.trim()) {
      return setConfirm({
        isOpen: true, title: 'Error', message: 'Name cannot be empty.', danger: true, hideCancel: true, action: () => {}
      })
    }
    
    const { error } = await supabase.rpc('set_nickname', { 
      p_target: renameModal.targetId, 
      p_name: newName.trim() 
    })
    
    if (error) {
      setConfirm({
        isOpen: true, title: 'Cannot Rename', message: error.message, danger: true, hideCancel: true, action: () => {}
      })
    } else {
      load()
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

        // NEW: Find the specific request status for this person
        const presetReq = dmRequests.find(r => r.stage === 'preset' && (r.pair_a === otherId || r.pair_b === otherId))
        const freeReq = dmRequests.find(r => r.stage === 'free' && (r.pair_a === otherId || r.pair_b === otherId))

        const isPresetAccepted = presetReq?.status === 'accepted'
        const isFreeAccepted = freeReq?.status === 'accepted'
        
        const isPresetPending = presetReq?.status === 'pending'
        const isFreePending = freeReq?.status === 'pending'

        return (
          <div key={`${b.user_a}-${b.user_b}`} className="card">
            <div className="row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button 
                  className="edit-icon-btn"
                  onClick={() => setRenameModal({ isOpen: true, targetId: otherId, currentName: name })}
                  title="Rename"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9"></path>
                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                  </svg>
                </button>
                <strong>{name}</strong>
              </div>

              <span className="badge">{bondTier}</span>
            </div>
            
            {bondTier === 'bond breaking' && (
              <p className="warn">This bond is fading. Favorite their next message to keep them.</p>
            )}
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap' }}>
              
              {/* MAIN CHAT BUTTON LOGIC */}
              {isFreeAccepted ? (
                <button className="ghost" onClick={() => navigate(`/chat/${otherId}`)}>
                  Open Chat
                </button>
              ) : isPresetAccepted ? (
                <>
                  <button className="ghost" onClick={() => navigate(`/chat/${otherId}`)}>
                    Open Chat
                  </button>
                  {/* If they are already chatting via preset, but hit resonance, let them request free text */}
                  {b.score > 120 && !isFreePending && (
                    <button className="ghost" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }} onClick={() => confirmRequestDM(otherId, name, 'free')}>
                      Request Free Text ✨
                    </button>
                  )}
                  {isFreePending && (
                    <button className="ghost" disabled>Free Text Pending...</button>
                  )}
                </>
              ) : isPresetPending ? (
                <button className="ghost" disabled>Chat Pending...</button>
              ) : (
                /* No accepted or pending requests, show normal buttons */
                <>
                  {b.score >= 20 && b.score <= 120 && (
                    <button 
                      className="ghost" style={{ fontSize: '0.8rem' }} 
                      onClick={() => confirmRequestDM(otherId, name, 'preset')}
                      disabled={requestingId === otherId}
                    >
                      {requestingId === otherId ? 'Sending...' : 'Request Chat'}
                    </button>
                  )}

                  {b.score > 120 && (
                    <button 
                      className="ghost" style={{ fontSize: '0.8rem', borderColor: 'var(--accent)', color: 'var(--accent)' }} 
                      onClick={() => confirmRequestDM(otherId, name, 'free')}
                      disabled={requestingId === otherId}
                    >
                      {requestingId === otherId ? 'Sending...' : 'Request Free Text ✨'}
                    </button>
                  )}
                </>
              )}
              
              <button 
                className="ghost" style={{ fontSize: '0.8rem', borderColor: 'var(--warn)', color: 'var(--warn)' }} 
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
        inputPlaceholder={confirm.inputPlaceholder}
        onConfirm={confirm.action}
        onCancel={() => setConfirm({ ...confirm, isOpen: false })}
      />

      <ConfirmModal 
        isOpen={renameModal.isOpen}
        title="Rename Contact"
        message={`Enter a new name for ${renameModal.currentName}:`}
        danger={false}
        hideCancel={false}
        showInput={true}
        inputPlaceholder="New name..."
        onConfirm={(newName) => {
          handleRename(newName);
          setRenameModal({ isOpen: false, targetId: null, currentName: '' });
        }}
        onCancel={() => setRenameModal({ isOpen: false, targetId: null, currentName: '' })}
      />
    </main>
  )
}