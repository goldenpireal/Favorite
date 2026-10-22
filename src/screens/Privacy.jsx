import { Link } from 'react-router-dom'

export default function Privacy() {
  return (
    <main className="pad" style={{ maxWidth: '800px', paddingBottom: '4rem' }}>
      <Link to="/" style={{ color: 'var(--accent)', textDecoration: 'none', marginBottom: '2rem', display: 'block' }}>
        ← Back to App
      </Link>
      
      <div className="card" style={{ padding: '2rem', lineHeight: '1.7' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>Privacy Policy</h1>
        <p className="muted" style={{ marginBottom: '2rem' }}>Last Updated: October 2024</p>

        <p>Welcome to Favorite. We built this platform with a "privacy by design" philosophy. Because the app is anonymous, we collect the absolute minimum amount of data required to make the app function.</p>

        <h3>1. What Data We Collect</h3>
        <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem' }}>
          <li><strong>Authentication Data:</strong> When you sign in with Google, we receive your Google User ID and email (for authentication only). Your email is never shown to other users.</li>
          <li><strong>Message Data:</strong> The 250-character notes you send, your favorite actions, and your private nicknames.</li>
          <li><strong>Device Data:</strong> Basic server logs to prevent abuse and manage rate limits.</li>
        </ul>

        <h3>2. How We Use Your Data</h3>
        <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem' }}>
          <li>To route your anonymous messages to random strangers.</li>
          <li>To calculate your bond scores, decay, and resonance tiers.</li>
          <li>To enforce daily limits, silent blocks, and moderate content.</li>
        </ul>

        <h3>3. Data Retention & Deletion</h3>
        <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem' }}>
          <li><strong>Undelivered Messages:</strong> Auto-deleted after 7 days.</li>
          <li><strong>Bond Death:</strong> If a bond drops below a 0 score, all associated messages, nicknames, and chat histories are <strong>permanently hard-deleted</strong>.</li>
          <li><strong>Bans:</strong> If banned, your account status is kept on a secure ban list to prevent you from returning.</li>
        </ul>

        <h3>4. Age Restriction (18+)</h3>
        <p style={{ marginBottom: '1.5rem' }}>Favorite is strictly for users aged 18 and older. We do not knowingly collect data from minors.</p>

        <h3>5. Data Security</h3>
        <p style={{ marginBottom: '1.5rem' }}>Your data is stored securely using Supabase (PostgreSQL). We use Row Level Security (RLS) to ensure users can only read their own messages. We do not sell your data.</p>
      </div>
    </main>
  )
}