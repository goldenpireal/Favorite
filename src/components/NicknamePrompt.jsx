import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function NicknamePrompt({ targetId, onDone }) {
  const [name, setName] = useState('')

  const save = async (skip) => {
    const { error } = await supabase.rpc('set_nickname', {
      p_target: targetId,
      p_name: skip ? null : name,
    })
    if (error) return alert(error.message)
    onDone()
  }

  return (
    <div className="overlay">
      <div className="modal">
        <h3>Name them</h3>
        <p className="muted">Only you will ever see this name.</p>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="The Void…" />
        <div className="row">
          <button className="ghost" onClick={() => save(true)}>Not now</button>
          <button onClick={() => save(false)}>Save</button>
        </div>
      </div>
    </div>
  )
}