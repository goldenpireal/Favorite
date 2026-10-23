import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function FeedbackWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [content, setContent] = useState('')
  const [status, setStatus] = useState('idle') // 'idle', 'sending', 'success', 'error'
  const [errorMsg, setErrorMsg] = useState('')

  const submitFeedback = async () => {
    if (!content.trim()) return
    setStatus('sending')

    const { data: { user } } = await supabase.auth.getUser()
    
    const { error } = await supabase.from('feedback').insert({
      user_id: user.id,
      content: content.trim()
    })

    if (error) {
      setStatus('error')
      setErrorMsg(error.message)
    } else {
      setStatus('success')
      setContent('')
      setTimeout(() => {
        setIsOpen(false)
        setStatus('idle')
      }, 2000)
    }
  }

  return (
    <div className="feedback-wrapper">
      {/* The Popup Modal */}
      {isOpen && (
        <div className="feedback-popup">
          <h3>Send Feedback</h3>
          <p className="muted" style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>
            Found a bug? Have an idea? Let us know.
          </p>
          
          {status === 'success' ? (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <p style={{ color: 'var(--accent)', fontWeight: 'bold' }}>Thank you! Feedback sent.</p>
            </div>
          ) : (
            <>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind?"
                rows={4}
                disabled={status === 'sending'}
                style={{ marginBottom: '1rem' }}
              />
              {status === 'error' && <p className="err" style={{ marginBottom: '1rem', fontSize: '0.8rem' }}>{errorMsg}</p>}
              <div className="row" style={{ justifyContent: 'flex-end', gap: '10px' }}>
                <button className="ghost" onClick={() => setIsOpen(false)} disabled={status === 'sending'}>
                  Cancel
                </button>
                <button onClick={submitFeedback} disabled={status === 'sending' || !content.trim()}>
                  {status === 'sending' ? 'Sending...' : 'Submit'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* The Floating Button */}
      <button className="feedback-btn" onClick={() => setIsOpen(!isOpen)} title="Send Feedback">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
        </svg>
      </button>
    </div>
  )
}