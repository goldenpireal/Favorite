import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom' // ADDED: For the privacy link
import { supabase } from '../lib/supabase'
import FeedbackWidget from '../components/FeedbackWidget'
import Onboarding from '../components/Onboarding'

export default function Compose() {
  const [body, setBody] = useState('')
  const [sendsLeft, setSendsLeft] = useState(5)
  const [err, setErr] = useState('')
  const [showIntro, setShowIntro] = useState(false)
  const [animationKey, setAnimationKey] = useState(0)
  
  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const today = new Date().toISOString().split('T')[0]
      const { data: counter } = await supabase
        .from('daily_counters')
        .select('sends')
        .eq('user_id', user.id)
        .eq('utc_date', today)
        .single()
      
      const used = counter ? counter.sends : 0
      setSendsLeft(5 - used)
    }
  }

  useEffect(() => {
    // Check if they have seen the intro before
    const hasSeenIntro = localStorage.getItem('hasSeenFavoriteIntro')
    if (!hasSeenIntro) {
      setShowIntro(true)
    }
  }, [])

  useEffect(() => { load() }, [])

  const send = async () => {
    setErr('')
    
    // 1. Call the Edge Function first
    const { data: modData, error: modError } = await supabase.functions.invoke('moderate-message', {
      body: { text: body }
    })

    if (modError) {
      return setErr('Moderation service is currently down. Try again later.')
    }

    // 2. Block if flagged
    if (modData?.flagged) {
      return setErr('Your message contains prohibited language and was not sent.')
    }

    // 3. Save to database if safe
    const { error } = await supabase.rpc('send_message', { p_body: body })
    if (error) return setErr(error.message)
    
    setBody('')
    load()
  }

  return (
    <main className="pad compose-layout">

      {showIntro && <Onboarding onComplete={() => {
        setShowIntro(false);
        setAnimationKey(prev => prev + 1); // Replays the tagline animation
      }} />}

      {/* 1. The Tagline (Now at the Top) */}
      <div className="brand-hero" key={animationKey}>
        <div className="hero-text-group">
          <div className="hero-top">The place where</div>
          <div className="hero-sub">Randoms become</div>
        </div>
        <div className="hero-favs">FAVS</div>
      </div>

      {/* 2. The Compose Box (Now pinned to the bottom) */}
      <div className="compose-area">
        <div className="row" style={{ marginBottom: '0.5rem' }}>
          <h2>Drop a note</h2>
          <button disabled={!body.trim() || sendsLeft <= 0} onClick={send}>
            {sendsLeft <= 0 ? 'Limit Reached' : 'Send to the void'}
          </button>
        </div>

        <textarea
          maxLength={250}
          rows={4}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="250 characters. A thought, a confession, a hello."
        />
        <div className="row">
          <span className="count">{body.length}/250</span>
          <span className="counter">{sendsLeft} / 5 left today</span>
        </div>
        {err && <p className="err">{err}</p>}
      </div>
      
      {/* 3. NEW: Privacy Policy Link (Bottom Left) */}
      {/* LEGAL LINKS */}
      <div className="legal-footer-links">
        <Link to="/privacy" className="privacy-corner-link">
          Privacy Policy
        </Link>
        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>•</span>
        <Link to="/terms" className="privacy-corner-link">
          Terms of Service
        </Link>
      </div>

        <FeedbackWidget />

    </main>
  )
}