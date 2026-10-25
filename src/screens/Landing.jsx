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

      {/* WARNING BANNER */}
      <div style={{
        background: 'rgba(255, 84, 112, 0.05)', // Much more translucent
        backdropFilter: 'blur(12px)',           // Frosted glass effect
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 84, 112, 0.4)', // Subtle coral border
        borderRadius: '16px',                    // Slightly rounder
        padding: '1.5rem',                       // More breathing room
        margin: '1.5rem auto',
        maxWidth: '420px',
        textAlign: 'center',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)' // Adds a slight lift
      }}>
        <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--danger)', fontSize: '1.4rem' }}>
          ⚠️ Early Development Build
        </h3>
        <p className="muted" style={{ margin: 0, fontSize: '1.05rem', lineHeight: 1.5, color: '#ffffff' }}>
          Favorite is currently in active development. Features are subject to change, and we cannot guarantee 100% uptime or data persistence yet. Please do not share sensitive information.
        </p>
      </div>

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