import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Queue() {
  const [queued, setQueued] = useState([])
  const [err, setErr] = useState('')

  const load = async () => {
    const { data } = await supabase
      .from('messages')
      .select('id, body, status, created_at')
      .eq('status', 'queued')
      .order('created_at', { ascending: false })
    setQueued(data ?? [])
  }

  useEffect(() => { load() }, [])

  const withdraw = async (id) => {
    const { error } = await supabase.rpc('withdraw_message', { p_message: id })
    if (error) return setErr(error.message)
    load()
  }

  return (
    <main className="pad">
      <h2>Drifting in the Void</h2>
      <p className="muted" style={{ marginBottom: '2rem' }}>
        These messages are waiting to be delivered to a stranger.
      </p>
      
      {err && <p className="err">{err}</p>}
      {queued.length === 0 && !err && <p className="muted" style={{ textAlign: 'center' }}>Nothing drifting right now.</p>}
      
      {queued.map((m) => (
        <div key={m.id} className="card">
          <p>{m.body}</p>
          <button className="ghost danger" style={{ fontSize: '0.8rem', marginTop: '10px' }} onClick={() => withdraw(m.id)}>
            Take back
          </button>
        </div>
      ))}
    </main>
  )
}