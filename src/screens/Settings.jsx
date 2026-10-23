import { useState } from 'react'
import { supabase } from '../lib/supabase'
import ConfirmModal from '../components/ConfirmModal'
import { usePushNotifications } from '../lib/usePushNotifications';

export default function Settings() {
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const { subscribe, isSubscribed, error: pushError } = usePushNotifications();
  const handleDeleteAccount = async () => {
    setIsDeleting(true)
    setError('')
    
    const { error } = await supabase.rpc('delete_my_account')
    
    if (error) {
      setError(error.message)
      setIsDeleting(false)
      return
    }
    
    // Once deleted, sign out
    await supabase.auth.signOut()
  }

  return (
    <main className="pad">
      <h2>Settings</h2>
      
      {error && <p className="err" style={{ marginBottom: '1rem' }}>{pushError}</p>}

        <div className="card" style={{ marginBottom: '2rem' }}>
        <h3>Notifications</h3>
        <p className="muted">Get notified when someone favorites your message or sends you a DM.</p>
        
        {error && <p className="err">{error}</p>}
        
        {!isSubscribed ? (
          <button onClick={subscribe}>Enable Push Notifications</button>
        ) : (
          <p className="muted" style={{ color: 'var(--accent)' }}>✅ Notifications are enabled!</p>
        )}
      </div>

      <div className="card" style={{ borderColor: 'rgba(255, 84, 112, 0.4)' }}>
        <h3 style={{ color: 'var(--danger)', marginBottom: '0.5rem' }}>Danger Zone</h3>
        <p className="muted" style={{ marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          Permanently delete your account, all your sent messages, your bonds, and your chat history. This action cannot be undone.
        </p>
        
        <button 
          className="ghost danger" 
          onClick={() => setShowConfirm(true)}
          disabled={isDeleting}
          style={{ width: '100%', maxWidth: '200px' }}
        >
          {isDeleting ? 'Deleting...' : 'Delete Account'}
        </button>
      </div>

      <ConfirmModal 
        isOpen={showConfirm}
        title="Delete Account"
        message="Are you absolutely sure? This will permanently delete your account, all your messages, and all your bonds. This cannot be undone."
        danger={true}
        hideCancel={false}
        onConfirm={handleDeleteAccount}
        onCancel={() => setShowConfirm(false)}
      />
    </main>
  )
}