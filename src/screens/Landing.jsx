import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Link } from 'react-router-dom'

export default function Landing() {
  const [isAdult, setIsAdult] = useState(false)

  const signIn = () =>
    supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })

  return (
    <main className="center">
      <h1>Favorite</h1>
      <p className="tag">Send a note to a stranger. The void decides who reads it.</p>
      
      <ul className="rules">
        <li>Write up to 250 characters. It drifts to one random stranger.</li>
        <li>If they favorite it, a bond forms — and you both get to name the other.</li>
        <li>Keep favoriting to keep the bond. Let it fade and you become strangers again.</li>
        <li>Reach resonance and the wall opens.</li>
      </ul>

      {/* NEW: 18+ Checkbox */}
      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '1rem auto', cursor: 'pointer', maxWidth: '400px' }}>
        <input 
          type="checkbox" 
          checked={isAdult} 
          onChange={(e) => setIsAdult(e.target.checked)} 
          style={{ width: '20px', height: '20px', margin: 0 }}
        />
        <span className="muted" style={{ fontSize: '0.9rem', textAlign: 'left' }}>
          I confirm that I am 18 years or older and agree to the Terms of Service.
        </span>
      </label>

      <button onClick={signIn} disabled={!isAdult} style={{ opacity: isAdult ? 1 : 0.5 }}>
        Continue with Google
      </button>
      
      <p className="fine">Be kind. Reports are reviewed. Zero tolerance for abuse.</p>
      {/* NEW: Privacy Link */}
      <p style={{ marginTop: '1.5rem', display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
        <Link to="/privacy" className="landing-privacy-link">
          Privacy Policy
        </Link>
        <Link to="/terms" className="landing-privacy-link">
          Terms of Service
        </Link>
      </p>
    </main>
  )
}