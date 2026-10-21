import { supabase } from '../lib/supabase'

export default function Landing() {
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
      <button onClick={signIn}>Continue with Google</button>
      <p className="fine">18+. Be kind. Reports are reviewed.</p>
    </main>
  )
}