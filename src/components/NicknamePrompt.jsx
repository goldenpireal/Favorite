import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function NicknamePrompt({ targetId, onDone }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('') // NEW: State for the inline error

  const save = async (skip) => {
    setError('') // Clear previous errors
    
    const { error } = await supabase.rpc('set_nickname', {
      p_target: targetId,
      p_name: skip ? null : name,
    })
    
    if (error) {
      // Show the error inside the modal instead of a browser alert
      return setError(error.message)
    }
    
    onDone()
  }

  return (
    <div className="overlay">
      <div className="modal">
        <h3>Name them</h3>
        <p className="muted" style={{ marginBottom: '1rem' }}>Only you will ever see this name.</p>
        
        {/* NEW: Show the error message here in red */}
        {error && <p className="err" style={{ marginBottom: '10px', fontSize: '0.85rem' }}>{error}</p>}
        
        <input 
          value={name} 
          onChange={(e) => setName(e.target.value)} 
          placeholder="The Void…" 
          onKeyDown={(e) => {
            // Allow pressing Enter to submit
            if (e.key === 'Enter') save(false)
          }}
        />
        
        <div className="row" style={{ marginTop: '1rem' }}>
          <button className="ghost" onClick={() => save(true)}>Not now</button>
          <button onClick={() => save(false)}>Save</button>
        </div>
      </div>
    </div>
  )
}