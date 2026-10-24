import { Link } from 'react-router-dom'

export default function Terms() {
  return (
    <main className="pad" style={{ maxWidth: '800px', paddingBottom: '4rem' }}>
      <Link to="/" style={{ color: 'var(--accent)', textDecoration: 'none', marginBottom: '2rem', display: 'block' }}>
        ← Back to App
      </Link>
      
      <div className="card" style={{ padding: '2rem', lineHeight: '1.7' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>Terms of Service</h1>
        <p className="muted" style={{ marginBottom: '2rem' }}>Last Updated: October 2024</p>

        <p>Welcome to Favorite. By accessing or using our website, you agree to be bound by these Terms of Service. If you do not agree, do not use the app.</p>

        <h3>1. Eligibility & Age Restriction</h3>
        <p>You must be at least <strong>18 years of age</strong> to use Favorite. By using the app, you represent and warrant that you meet this requirement. We do not knowingly allow minors to use the platform.</p>

        <h3>2. User Conduct</h3>
        <p>Favorite is built on anonymity, but anonymity does not mean consequence-free. You agree NOT to use the app to:</p>
        <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem' }}>
          <li>Send hate speech, harassment, or threats.</li>
          <li>Share sexually explicit content, illegal content, or content promoting self-harm.</li>
          <li>Spam or attempt to manipulate the bond/routing algorithms.</li>
          <li>Impersonate others or attempt to deanonymize other users.</li>
        </ul>

        <h3>3. Moderation & Enforcement</h3>
        <p>We reserve the right (but do not assume the obligation) to review reported content.</p>
        <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem' }}>
          <li><strong>Zero Tolerance:</strong> Accounts that violate these terms can be permanently banned without notice.</li>
          <li><strong>Consequences:</strong> Banned users will have their accounts, messages, bonds, and chat histories permanently deleted. We maintain a record of banned accounts to prevent evasion.</li>
        </ul>

        <h3>4. Anonymity & Privacy</h3>
        <p>Your interactions with other users are anonymous. However, you are not anonymous to us. We collect basic information (like your Google email) for authentication and safety purposes. Your use of the app is also governed by our Privacy Policy.</p>

        <h3>5. Account Termination</h3>
        <p>You may delete your account at any time via the Settings page. This action is permanent and will wipe all your messages, bonds, and chat history. We reserve the right to suspend or terminate accounts at our discretion.</p>

        <h3>6. Limitation of Liability</h3>
        <p>Favorite is provided "as is" without warranties of any kind. We are not responsible for the content posted by users or for any emotional, psychological, or financial harm resulting from your use of the app. Use at your own risk.</p>
      </div>
    </main>
  )
}