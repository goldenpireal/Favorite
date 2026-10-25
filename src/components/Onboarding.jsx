import { useState } from 'react'

export default function Onboarding({ onComplete }) {
  const [mockMessage, setMockMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  
  // Changed from boolean to step counter to handle 3 screens
  const [step, setStep] = useState(0) 
  const [mockName, setMockName] = useState('')
  const handleSend = () => {
    if (!mockMessage.trim()) return
    setIsSending(true)
    
    // Fake delay to simulate sending, then move to step 2
    setTimeout(() => {
      setIsSending(false)
      setStep(2)
    }, 1000)
  }

  const finishOnboarding = () => {
    localStorage.setItem('hasSeenFavoriteIntro', 'true')
    onComplete()
  }

  return (
    <div className="overlay" style={{ zIndex: 2000, background: 'rgba(0, 0, 0, 0.3)', backdropFilter: 'blur(12px)' }}>
      
      <div className="modal" style={{ 
        maxWidth: '550px', 
        padding: '2.5rem', 
        boxShadow: '0 0 50px rgba(255, 107, 107, 0.2)',
        background: 'rgba(30, 32, 40, 0.85)',
        textAlign: 'center'
      }}>
        
                {/* STEP 0: WELCOME / SKIP PROMPT */}
        {step === 0 && (
          <div style={{ animation: 'scaleUp 0.4s ease-out', padding: '1rem 0' }}>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--accent)', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
              Are you already a Fav?
            </h1>
            
            <p className="muted" style={{ fontSize: '1.1rem', lineHeight: '1.6', fontWeight: '500', marginBottom: '2.5rem' }}>
              We built a quick interactive guide to show you how the void works, how to build bonds, and how to reach resonance. 
              <br/><br/>
              Do you want a tour, or do you want to jump right in?
            </p>

            <div className="row" style={{ justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <button 
                className="ghost" 
                onClick={finishOnboarding}
                style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }}
              >
                Skip & Enter
              </button>
              
              <button 
                onClick={() => setStep(1)}
                style={{ padding: '0.8rem 2rem', fontSize: '1rem', background: 'var(--accent)', color: '#fff', border: '1px solid var(--accent)' }}
              >
                Continue Guide
              </button>
            </div>
          </div>
        )}

        {/* STEP 1: THE COMPOSE BOX */}
        {step === 1 && (
          <>
            <div style={{ marginBottom: '2rem' }}>
              <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', color: 'var(--accent)', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
                The Void is Listening
              </h1>
              <p className="muted" style={{ fontSize: '1.1rem', lineHeight: '1.6', fontWeight: '500' }}>
                Write a thought, a secret, or a hello. We will hand it to a random stranger. Try it out below!
              </p>
            </div>

            <div className="compose-area" style={{ marginTop: 0, paddingBottom: 0, textAlign: 'left' }}>
              <div className="row" style={{ marginBottom: '0.5rem' }}>
                <h2 style={{ fontSize: '1.4rem', margin: 0 }}>Drop a note</h2>
                <button 
                  onClick={handleSend} 
                  disabled={!mockMessage.trim() || isSending}
                >
                  {isSending ? 'Sending...' : 'Send to the void'}
                </button>
              </div>

              <textarea
                maxLength={250}
                rows={4}
                value={mockMessage}
                onChange={(e) => setMockMessage(e.target.value)}
                placeholder="250 characters. A thought, a confession, a hello."
                disabled={isSending}
                style={{
                  background: 'rgba(255, 255, 255, 0.15)', 
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: '#ffffff',
                }}
              />
              
              <div className="row">
                <span className="count">{mockMessage.length}/250</span>
                <span className="counter">5 / 5 left today</span>
              </div>
            </div>
          </>
        )}

        {/* STEP 2: THE VOID REVEAL */}
        {step === 2 && (
          <div style={{ animation: 'scaleUp 0.4s ease-out', padding: '1rem 0' }}>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--accent)', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
              Sent into the Void
            </h1>
            
            <p className="muted" style={{ fontSize: '1.1rem', lineHeight: '1.6', fontWeight: '500', marginBottom: '2.5rem' }}>
              The message you send drifts in the void, waiting to be picked up by a stranger. 
              To see it, enter the void.
            </p>

            {/* The Fake Void Button (Goes to Step 3 now) */}
            <div 
              onClick={() => setStep(3)}
              style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '10px',
                background: 'rgba(255, 107, 107, 0.15)',
                border: '1px solid rgba(255, 107, 107, 0.6)',
                padding: '0.8rem 2rem',
                borderRadius: '999px',
                cursor: 'pointer',
                fontSize: '1.2rem',
                fontWeight: '700',
                color: '#ffffff',
                boxShadow: '0 0 20px rgba(255, 107, 107, 0.3)',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              Void
              <span 
                className="inbox-dot" 
                style={{ 
                  position: 'relative', top: 0, right: 0, width: '10px', height: '10px', animation: 'pulse 1.5s infinite'
                }} 
              />
            </div>
          </div>
        )}

        {/* STEP 3: THE VOID PAGE WITH TAKE BACK */}
        {step === 3 && (
          <div style={{ animation: 'scaleUp 0.4s ease-out', textAlign: 'left' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '1rem', color: '#ffffff' }}>The Void</h2>
            <p className="muted" style={{ textAlign: 'center', marginBottom: '2rem' }}>
              This is where your outgoing messages wait. If you change your mind, you can take it back before a stranger receives it.
            </p>

            {/* Recreating the exact Card from the Void page */}
            <div className="card" style={{ background: 'rgba(255,255,255,0.1)' }}>
              <p style={{ marginTop: 0 }}>{mockMessage}</p>
              <button className="ghost danger" style={{ fontSize: '0.8rem' }} >
                Take back
              </button>
            </div>

             {/* ADD THIS BELOW THE CARD */}
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <p className="muted" style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>
                Or, if you're ready to let fate decide...
              </p>
              <button 
                onClick={() => setStep(4)} 
                style={{ width: '100%', fontSize: '1rem', padding: '0.8rem' }}
              >
                Let it stay in the void
              </button>
            </div>
          </div>
        )}

                {/* STEP 4: THE INBOX REVEAL */}
        {step === 4 && (
          <div style={{ animation: 'scaleUp 0.4s ease-out', padding: '1rem 0' }}>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--accent)', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
              Waitt!!
            </h1>
            
            <p className="muted" style={{ fontSize: '1.1rem', lineHeight: '1.6', fontWeight: '500', marginBottom: '2.5rem' }}>
              I think you have got a message from a stranger. Click inbox to view it.
            </p>

            <div 
              onClick={() => setStep(5)}
              style={{ 
                display: 'inline-flex', alignItems: 'center', gap: '10px',
                background: 'rgba(255, 255, 255, 0.15)', border: '1px solid rgba(255, 255, 255, 0.3)',
                padding: '0.8rem 2rem', borderRadius: '999px', cursor: 'pointer',
                fontSize: '1.2rem', fontWeight: '700', color: '#ffffff',
                boxShadow: '0 0 20px rgba(255, 255, 255, 0.1)', transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              Inbox
              <span className="inbox-dot" style={{ position: 'relative', top: 0, right: 0, width: '10px', height: '10px', animation: 'pulse 1.5s infinite' }} />
            </div>
          </div>
        )}

        {/* STEP 5: THE INBOX VIEW (FAVORITE) */}
        {step === 5 && (
          <div style={{ animation: 'scaleUp 0.4s ease-out', textAlign: 'left' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '1rem', color: '#ffffff' }}>Inbox</h2>
            
            <div className="card" style={{ background: 'rgba(255,255,255,0.1)' }}>
              <div className="row">
                <strong>someone</strong>
              </div>
              <p style={{ margin: '10px 0', fontWeight: 500 }}>Hello! This is a test message from a stranger. What do you think?</p>
              
              {/* Recreating the actual inbox button layout */}
              <div className="inbox-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '15px' }}>
                <button onClick={() => setStep(6)} style={{ background: 'var(--accent)', color: '#fff', border: '1px solid var(--accent)', flex: '1 1 auto' }}>
                  Favorite
                </button>
                <button className="ghost danger" disabled style={{ opacity: 0.3, flex: '1 1 auto' }}>
                  Block
                </button>
                <button className="ghost" disabled style={{ opacity: 0.3, flex: '1 1 auto' }}>
                  Report
                </button>
              </div>
            </div>
            
            <p className="muted" style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', lineHeight: 1.5 }}>
              If you like it, hit Favorite. This creates a bond and allows you to name them.
            </p>
          </div>
        )}

                {/* STEP 6: THE SAFETY VIEW */}
        {step === 6 && (
          <div style={{ animation: 'scaleUp 0.4s ease-out', textAlign: 'left' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '1rem', color: '#ffffff' }}>Inbox</h2>
            
            <div className="card" style={{ background: 'rgba(255,255,255,0.1)' }}>
              <div className="row">
                <strong>someone</strong>
                <span className="badge">favorited</span>
              </div>
              <p style={{ margin: '10px 0', fontWeight: 500 }}>Hello! This is a test message from a stranger. What do you think?</p>
              
              <div className="inbox-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '15px' }}>
                <button disabled style={{ background: 'var(--accent)', color: '#fff', border: '1px solid var(--accent)', opacity: 0.3, flex: '1 1 auto' }}>
                  Favorite
                </button>
                
                {/* Clickable safety buttons */}
                <button className="ghost danger"  style={{ flex: '1 1 auto', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                  Block
                </button>
                <button className="ghost"  style={{ flex: '1 1 auto', borderColor: 'var(--warn)', color: 'var(--warn)' }}>
                  Report
                </button>
              </div>
            </div>
            
            <p className="muted" style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', lineHeight: 1.5 }}>
              If you don't feel comfortable with the message, you can <strong>Block</strong> (they can never message you again).<br/><br/>
              If you want to report the message, click <strong>Report</strong>. (Action will be taken against fake reports).
            </p>
                        {/* ADD THIS BELOW THE SAFETY TEXT */}
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <button 
                onClick={() => setStep(7)} 
                style={{ width: '100%', fontSize: '1rem', padding: '0.8rem' }}
              >
                Let the message stay
              </button>
            </div>
          </div>
        )}

                {/* STEP 7: THE NOTIFICATION REVEAL */}
        {step === 7 && (
          <div style={{ animation: 'scaleUp 0.4s ease-out', padding: '1rem 0' }}>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--accent)', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
              Almost there...
            </h1>
            
            <p className="muted" style={{ fontSize: '1.1rem', lineHeight: '1.6', fontWeight: '500', marginBottom: '2.5rem' }}>
              I think you have got a message. Click the notification bell to continue.
            </p>

            {/* The Big Bell Icon */}
            <div 
              onClick={() => setStep(8)}
              style={{ 
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: '80px', height: '80px', borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.3)',
                cursor: 'pointer', position: 'relative',
                boxShadow: '0 0 20px rgba(255, 255, 255, 0.1)', transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
              </svg>
              
              {/* The Red Dot */}
              <span 
                className="inbox-dot" 
                style={{ 
                  position: 'absolute', top: '10px', right: '10px', 
                  width: '14px', height: '14px', 
                  animation: 'pulse 1.5s infinite',
                  border: '2px solid #1e2028' // Adds a gap between the dot and the bell
                }} 
              />
            </div>
            
            <p className="fine" style={{ marginTop: '2rem', fontSize: '0.85rem' }}>
              Click the bell to see what it says.
            </p>
          </div>
        )}

                {/* STEP 8: THE NOTIFICATIONS DROPDOWN */}
        {step === 8 && (
          <div style={{ animation: 'scaleUp 0.4s ease-out', padding: '1rem 0' }}>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--accent)', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
              Notifications
            </h1>
            
            <p className="muted" style={{ fontSize: '1.1rem', lineHeight: '1.6', fontWeight: '500', marginBottom: '1.5rem' }}>
              This is where your alerts live. Name them to continue.
            </p>

            {/* Recreating the Notification Dropdown UI */}
            <div style={{ 
              background: 'rgba(15, 17, 24, 0.95)', 
              border: '1px solid rgba(255, 255, 255, 0.15)', 
              borderRadius: '16px', 
              padding: '1.5rem', 
              textAlign: 'left',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)'
            }}>
              
              {/* Notification 1 */}
              <div style={{ marginBottom: '15px', borderBottom: '1px solid #232633', paddingBottom: '15px' }}>
                <p style={{ margin: '0 0 10px 0', fontSize: '0.95rem', fontWeight: 500 }}>
                  Your message reached a stranger.
                </p>
                <button className="ghost" style={{ fontSize: '0.8rem', padding: '4px 8px' }}>
                  Dismiss
                </button>
              </div>

              {/* Notification 2 */}
              <div>
                <p style={{ margin: '0 0 10px 0', fontSize: '0.95rem', fontWeight: 500 }}>
                  Someone favorited your message!
                </p>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    onClick={() => setStep(9)} 
                    style={{ padding: '4px 8px', fontSize: '0.8rem', background: 'var(--accent)', color: '#fff', border: '1px solid var(--accent)' }}
                  >
                    Name them
                  </button>
                  <button className="ghost" style={{ padding: '4px 8px', fontSize: '0.8rem' }}>
                    Dismiss
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

                {/* STEP 9: THE NAMING PROMPT */}
        {step === 9 && (
          <div style={{ animation: 'scaleUp 0.4s ease-out', textAlign: 'left' }}>
            
            <div style={{ background: 'rgba(20, 22, 30, 0.95)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '20px', padding: '1.5rem', boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)' }}>
              <h3 style={{ textAlign: 'center', marginBottom: '0.5rem', color: '#ffffff', fontSize: '1.5rem' }}>Name them</h3>
              <p className="muted" style={{ textAlign: 'center', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                Only you will ever see this name.
              </p>
              
              <input 
                value={mockName} 
                onChange={(e) => setMockName(e.target.value)} 
                placeholder="Mystery Poet..." 
                style={{ 
                  width: '100%', 
                  background: 'rgba(255, 255, 255, 0.05)', 
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: '#ffffff',
                  padding: '0.8rem 1rem',
                  borderRadius: '12px',
                  fontSize: '1rem',
                  marginBottom: '1rem'
                }}
              />
              
              <p className="muted" style={{ fontSize: '0.8rem', textAlign: 'center', marginBottom: '1.5rem', lineHeight: 1.4 }}>
                If you skip this, we will give them a default name like <br/>
                <strong style={{ color: 'var(--accent)' }}>"random favorite (1)"</strong>.
              </p>

              <div className="row" style={{ justifyContent: 'center', gap: '1rem' }}>
                <button 
                  className="ghost" 
                  onClick={() => {
                    setMockName('random favorite (1)'); // Assign default name
                    setStep(10); // Move forward
                  }}
                >
                  Not now
                </button>
                <button 
                  onClick={() => setStep(10)}
                >
                  Save
                </button>
              </div>
            </div>

            <p className="fine" style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.9rem' }}>
              You're all set! Click Save or Not now to enter the app.
            </p>

          </div>
        )}

                {/* STEP 10: THE FAVORITES REVEAL */}
        {step === 10 && (
          <div style={{ animation: 'scaleUp 0.4s ease-out', padding: '1rem 0' }}>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--accent)', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
              Your Favorites
            </h1>
            
            <p className="muted" style={{ fontSize: '1.1rem', lineHeight: '1.6', fontWeight: '500', marginBottom: '2.5rem' }}>
              All your favorites (the people you have named) live here. This is where you build bonds and chat.
            </p>

            {/* The Fake Favorites Button */}
            <div 
              onClick={() => setStep(11)}
              style={{ 
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                background: 'rgba(255, 107, 107, 0.15)', border: '1px solid rgba(255, 107, 107, 0.6)',
                padding: '0.8rem 2.5rem', borderRadius: '999px', cursor: 'pointer',
                fontSize: '1.2rem', fontWeight: '700', color: '#ffffff',
                boxShadow: '0 0 20px rgba(255, 107, 107, 0.3)', transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
              Favorites
            </div>

            <p className="fine" style={{ marginTop: '2rem', fontSize: '0.9rem' }}>
              Click Favorites to enter the app.
            </p>
          </div>
        )}

                {/* STEP 11: THE FAVORITES LIST */}
        {step === 11 && (
          <div style={{ animation: 'scaleUp 0.4s ease-out', textAlign: 'left' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '1rem', color: '#ffffff' }}>Your Favorites</h2>
            <p className="muted" style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '0.95rem' }}>
              This is where the people you've bonded with live. 
            </p>

            {/* Recreating the actual Favorites Card */}
            <div className="card" style={{ background: 'rgba(15, 17, 24, 0.85)' }}>
              <div className="row">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button className="edit-icon-btn" title="Rename">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9"></path>
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                    </svg>
                  </button>
                  <strong>{mockName || 'random favorite (1)'}</strong>
                </div>
                <span className="badge">single bond</span>
              </div>
              
              <div style={{ display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap' }}>
                <button onClick={() => setStep(12)} className="ghost" style={{ fontSize: '0.8rem' }}>
                  Request Chat
                </button>
                <button className="ghost danger" style={{ fontSize: '0.8rem' }}>
                  Block User
                </button>
                <button className="ghost" style={{ fontSize: '0.8rem', borderColor: 'var(--warn)', color: 'var(--warn)' }}>
                  Report
                </button>
              </div>
            </div>

            <p className="muted" style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', lineHeight: 1.5 }}>
              If you click <strong>Request Chat</strong>, a request will be sent. If they accept, you can message them in the Chats tab.
            </p>
          </div>
        )}

                {/* STEP 12: THE END */}
        {/* STEP 12: THE BOND SYSTEM */}
        {step === 12 && (
          <div style={{ animation: 'scaleUp 0.4s ease-out', textAlign: 'left' }}>
                        {/* Header with mobile-only button */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ margin: 0, color: '#ffffff', textAlign: 'left', fontSize: '1.5rem' }}>Your Favorites</h2>
              <button 
                className="mobile-resonance-btn"
                onClick={() => setStep(13)}
              >
                Resonance ?
              </button>
            </div>
            
            {/* Recreating the actual Favorites Card, now pending */}
            <div className="card" style={{ background: 'rgba(15, 17, 24, 0.85)' }}>
              <div className="row">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button className="edit-icon-btn" title="Rename">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9"></path>
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                    </svg>
                  </button>
                  <strong>{mockName || 'random favorite (1)'}</strong>
                </div>
                <span className="badge">single bond</span>
              </div>
              
              <div style={{ display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap' }}>
                <button className="ghost" disabled style={{ fontSize: '0.8rem' }}>
                  Chat Pending...
                </button>
                <button className="ghost danger" style={{ fontSize: '0.8rem' }}>
                  Block User
                </button>
                <button className="ghost" style={{ fontSize: '0.8rem', borderColor: 'var(--warn)', color: 'var(--warn)' }}>
                  Report
                </button>
              </div>
            </div>

            {/* THE BOND EXPLANATION */}
            <div style={{ marginTop: '2rem', background: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h3 style={{ textAlign: 'center', color: 'var(--accent)', marginBottom: '1rem', fontSize: '1.3rem' }}>
                The Bond
              </h3>
              <p className="muted" style={{ textAlign: 'center', fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
                The more messages you favorite from <strong>{mockName || 'random favorite (1)'}</strong>, the more your bond grows.
              </p>

              {/* TIERS VISUAL */}
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                <span className="badge" style={{ opacity: 1 }}>Single</span>
                <span style={{ color: 'var(--muted)' }}>→</span>
                <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>Double</span>
                <span style={{ color: 'var(--muted)' }}>→</span>
                <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>Triple</span>
                <span style={{ color: 'var(--muted)' }}>→</span>
                <span className="badge" style={{ borderColor: '#fff', color: '#fff', background: 'var(--accent)' }}>Resonance ✨</span>
              </div>

              <p className="warn" style={{ textAlign: 'center', fontSize: '0.85rem', lineHeight: 1.4 }}>
                ⚠️ Not responding can lead to a reduction in bonding, and the bond may even break.
              </p>
            </div>

            <div className="desktop-resonance-btn" style={{ textAlign: 'center', marginTop: '2rem' }}>
              <button onClick={() => setStep(13)} style={{ fontSize: '1.1rem', padding: '0.8rem 2.5rem' }}>
                What happens at Resonance? 
              </button>
            </div>
          </div>
        )}

                {/* STEP 13: THE RESONANCE REVEAL */}
        {step === 13 && (
          <div style={{ animation: 'scaleUp 0.4s ease-out', textAlign: 'left' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '1rem', color: '#ffffff' }}>Your Favorites</h2>
            
            {/* Recreating the Favorites Card at Resonance */}
            <div className="card" style={{ background: 'rgba(15, 17, 24, 0.85)', borderColor: 'var(--accent)', boxShadow: '0 0 20px rgba(255, 107, 107, 0.2)' }}>
              <div className="row">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button className="edit-icon-btn" title="Rename">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9"></path>
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                    </svg>
                  </button>
                  <strong>{mockName || 'random favorite (1)'}</strong>
                </div>
                <span className="badge" style={{ background: 'var(--accent)', color: '#fff', border: '1px solid var(--accent)', boxShadow: '0 0 10px rgba(255, 107, 107, 0.4)' }}>
                  resonance
                </span>
              </div>
              
              <div style={{ display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap' }}>
                <button className="ghost" style={{ fontSize: '0.8rem' }}>
                  Open Chat
                </button>
                
                {/* The Magical Free Text Button */}
                <button 
                  onClick={() => setStep(14)}
                  className="ghost" 
                  style={{ fontSize: '0.8rem', borderColor: 'var(--accent)', color: 'var(--accent)', boxShadow: '0 0 15px rgba(255, 107, 107, 0.3)' }}
                >
                  Request Free Text ✨
                </button>
                
                <button className="ghost danger" style={{ fontSize: '0.8rem' }}>
                  Block User
                </button>
              </div>
            </div>

            <p className="muted" style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.95rem', lineHeight: 1.5 }}>
              When you reach <strong>Resonance</strong>, the wall finally opens. Click the magical button to request unlocking Free Text DMs.
            </p>
          </div>
        )}

                {/* STEP 14: THE FINAL ACCEPTED STATE */}
        {step === 14 && (
          <div style={{ animation: 'scaleUp 0.4s ease-out', textAlign: 'left' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '1rem', color: '#ffffff' }}>Your Favorites</h2>
            
            <div className="card" style={{ background: 'rgba(15, 17, 24, 0.85)', borderColor: 'var(--accent)', boxShadow: '0 0 20px rgba(255, 107, 107, 0.2)' }}>
              <div className="row">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <strong>{mockName || 'random favorite (1)'}</strong>
                </div>
                <span className="badge" style={{ background: 'var(--accent)', color: '#fff', border: '1px solid var(--accent)' }}>
                  resonance
                </span>
              </div>
              
              <div style={{ display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap' }}>
                {/* The Accepted Open Chat Button */}
                <button 
                  className="ghost" 
                  style={{ fontSize: '0.8rem', borderColor: 'var(--accent)', color: 'var(--accent)', boxShadow: '0 0 15px rgba(255, 107, 107, 0.3)' }}
                >
                  Open Chat
                </button>
                <button className="ghost danger" style={{ fontSize: '0.8rem' }}>
                  Block User
                </button>
              </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '2rem', padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: 'var(--accent)', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
                Now you are ready to become a Fav
              </h1>
              <p className="muted" style={{ fontSize: '1rem', lineHeight: '1.6', fontWeight: '500', marginBottom: '2rem' }}>
                They accepted your request! You can chat with them at the chat section, or by clicking the Open Chat button here.
              </p>
              
              <button 
                onClick={finishOnboarding} 
                style={{ fontSize: '1.1rem', padding: '0.8rem 2.5rem', background: 'var(--accent)', color: '#fff', border: '1px solid var(--accent)', boxShadow: '0 0 20px rgba(255, 107, 107, 0.4)' }}
              >
                Enter Favorite
              </button>
            </div>
          </div>
        )}



      </div>
    </div>
  )
}