import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import NicknamePrompt from '../components/NicknamePrompt'
import ConfirmModal from '../components/ConfirmModal'

export default function Inbox() {
  const [items, setItems] = useState([])
  const [nicknames, setNicknames] = useState({})
  const [blocks, setBlocks] = useState([])
  const [convicts, setConvicts] = useState([]) // Stores IDs of recently convicted users
  const [prompt, setPrompt] = useState(null)
  const [err, setErr] = useState('')
  const [favsLeft, setFavsLeft] = useState(10)
  const [confirm, setConfirm] = useState({ isOpen: false, title: '', message: '', danger: false, action: null })

  const load = async () => {
    const { data, error } = await supabase
      .from('deliveries')
      .select(`
        id, delivered_at, opened_at, favorited_at, receiver_id,
        messages!inner(id, body, sender_id)
      `)
      .order('delivered_at', { ascending: false })
    
    if (error) return setErr(error.message)

    // Fetch nicknames
    const { data: nData } = await supabase.from('nicknames').select('target_id, name')
    const nMap = {}
    if (nData) nData.forEach(n => { nMap[n.target_id] = n.name })

    // Fetch blocks
    const { data: blkData } = await supabase.from('blocks').select('blocked_id')
    const blockedIds = blkData ? blkData.map(b => b.blocked_id) : []

    // Fetch convicted users (red marks)
    const { data: cData } = await supabase
      .from('profiles')
      .select('id')
      .gt('convicted_until', new Date().toISOString())
    const convictedIds = cData ? cData.map(c => c.id) : []

    // Fetch daily limits
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const today = new Date().toISOString().split('T')[0]
      const { data: counter } = await supabase.from('daily_counters').select('favorites').eq('user_id', user.id).eq('utc_date', today).single()
      setFavsLeft(10 - (counter ? counter.favorites : 0))
    }

    setItems(data ?? [])
    setNicknames(nMap)
    setBlocks(blockedIds)
    setConvicts(convictedIds)
  }

  useEffect(() => { load() }, [])

  const open = async (d) => {
    if (!d.opened_at) await supabase.rpc('open_delivery', { p_delivery: d.id })
    load()
  }

  const favorite = async (d) => {
    const { error } = await supabase.rpc('favorite_delivery', { p_delivery: d.id, p_name: null })
    if (error) return alert(error.message)
    if (!nicknames[d.messages.sender_id]) setPrompt({ targetId: d.messages.sender_id })
    load()
  }

  const confirmBlock = (senderId) => {
    setConfirm({
      isOpen: true, title: 'Block User', message: 'Are you sure? This will permanently sever the bond.', danger: true,
      action: async () => {
        const { error } = await supabase.rpc('block_user', { p_target: senderId })
        if (error) alert(error.message)
        load()
      }
    })
  }

  const confirmReport = (senderId, messageId) => {
    setConfirm({
      isOpen: true, title: 'Report Message', message: 'Are you sure you want to report this? It will be reviewed by an admin and the sender will be blocked immediately.', danger: true,
      action: async () => {
        const { error } = await supabase.rpc('report_user', { p_offender: senderId, p_message: messageId })
        if (error) alert(error.message)
        else alert("Report submitted. The user has been blocked.")
        load()
      }
    })
  }

  const confirmDelete = (deliveryId) => {
    setConfirm({
      isOpen: true, title: 'Delete Message', message: 'Are you sure you want to delete this message? It will be permanently removed.', danger: true,
      action: async () => {
        const { error } = await supabase.rpc('delete_delivery', { p_delivery_id: deliveryId })
        if (error) alert(error.message)
        load()
      }
    })
  }

  const confirmClearAll = () => {
    setConfirm({
      isOpen: true, title: 'Clear Inbox', message: 'Are you sure you want to delete ALL messages in your inbox? This cannot be undone.', danger: true,
      action: async () => {
        const { error } = await supabase.rpc('clear_inbox')
        if (error) alert(error.message)
        load()
      }
    })
  }

  return (
    <main className="pad">
      <div className="row" style={{ marginBottom: '1rem' }}>
        <h2>Inbox</h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span className="counter">{favsLeft} / 10 favorites left</span>
          {items.length > 0 && (
            <button className="ghost danger" style={{ fontSize: '0.8rem' }} onClick={confirmClearAll}>Clear All</button>
          )}
        </div>
      </div>

      {err && <p className="err">{err}</p>}
      {items.length === 0 && !err && <p className="muted">No messages yet.</p>}
      
      {items.map((d) => {
        const isBlocked = blocks.includes(d.messages.sender_id)
        const isConvict = convicts.includes(d.messages.sender_id)
        const baseName = nicknames[d.messages.sender_id] || 'someone'
        const displayName = isBlocked ? `${baseName} (blocked)` : baseName

        return (
          <div key={d.id} className="card" onClick={() => open(d)}>
            <div className="row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <strong style={{ opacity: isBlocked ? 0.5 : 1 }}>{displayName}</strong>
                {/* RED MARK */}
                {isConvict && !isBlocked && (
                  <span style={{ fontSize: '0.7rem', background: 'var(--danger)', color: '#fff', padding: '2px 8px', borderRadius: '999px', fontWeight: 'bold' }}>
                    ⚠️ Convicted
                  </span>
                )}
              </div>
              {d.favorited_at && !isBlocked && <span className="badge">favorited</span>}
            </div>
            
            <p style={{ opacity: isBlocked ? 0.5 : 1 }}>
              {d.opened_at ? d.messages.body : 'Open to read.'}
            </p>
            
            {d.opened_at && !isBlocked && (
              <div className="row" style={{ marginTop: '15px' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {!d.favorited_at && (
                    <button onClick={(e) => { e.stopPropagation(); favorite(d) }}>Favorite</button>
                  )}
                  <button className="ghost danger" onClick={(e) => { e.stopPropagation(); confirmBlock(d.messages.sender_id) }}>Block</button>
                  <button className="ghost" style={{ borderColor: 'var(--warn)', color: 'var(--warn)' }} onClick={(e) => { e.stopPropagation(); confirmReport(d.messages.sender_id, d.messages.id) }}>Report</button>
                </div>
                <button className="ghost" onClick={(e) => { e.stopPropagation(); confirmDelete(d.id) }}>Delete</button>
              </div>
            )}
          </div>
        )
      })}

      {prompt && <NicknamePrompt targetId={prompt.targetId} onDone={() => { setPrompt(null); load() }} />}
      
      <ConfirmModal 
        isOpen={confirm.isOpen} title={confirm.title} message={confirm.message} danger={confirm.danger}
        onConfirm={confirm.action} onCancel={() => setConfirm({ ...confirm, isOpen: false })}
      />
    </main>
  )
}