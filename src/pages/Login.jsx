import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth.jsx'

export default function Login() {
  const { user } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const from = loc.state?.from || '/compte'
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ email: '', password: '', name: '' })
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (user) nav(from, { replace: true }) }, [user, from, nav])

  const google = async () => {
    setErr('')
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}${from}` } })
    if (error) setErr(error.message)
  }

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setMsg(''); setBusy(true)
    let res
    if (mode === 'login') res = await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
    else if (mode === 'signup') {
      res = await supabase.auth.signUp({ email: form.email, password: form.password, options: { data: { full_name: form.name }, emailRedirectTo: `${window.location.origin}/compte` } })
      if (!res.error && !res.data.session) setMsg('Compte créé ! Un e-mail de confirmation vient de vous être envoyé, cliquez sur le lien pour activer votre compte.')
    } else {
      res = await supabase.auth.resetPasswordForEmail(form.email, { redirectTo: `${window.location.origin}/nouveau-mot-de-passe` })
      if (!res.error) setMsg('Si un compte existe avec cette adresse, vous allez recevoir un lien pour choisir un nouveau mot de passe.')
    }
    setBusy(false)
    if (res.error) setErr(traduire(res.error.message))
  }

  const f = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) })
  return (
    <div className="page narrow">
      <div className="card auth-card">
        <h1 className="page-title">{mode === 'login' ? 'Connexion' : mode === 'signup' ? 'Créer mon compte' : 'Mot de passe oublié'}</h1>
        {mode !== 'reset' && (
          <>
            <button className="btn btn-google btn-block" onClick={google}>
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
              Continuer avec Google
            </button>
            <div className="sep"><span>ou par e-mail</span></div>
          </>
        )}
        <form onSubmit={submit} className="form">
          {mode === 'signup' && <label>Prénom et nom<input className="input" required {...f('name')} /></label>}
          <label>Adresse e-mail<input className="input" type="email" required autoComplete="email" {...f('email')} /></label>
          {mode !== 'reset' && <label>Mot de passe<input className="input" type="password" required minLength={6} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} {...f('password')} /></label>}
          {err && <p className="error">{err}</p>}
          {msg && <p className="success">{msg}</p>}
          <button className="btn btn-block" disabled={busy}>{busy ? '…' : mode === 'login' ? 'Me connecter' : mode === 'signup' ? 'Créer mon compte' : 'Envoyer le lien'}</button>
        </form>
        <div className="auth-links">
          {mode === 'login' ? (
            <>
              <button className="link" onClick={() => setMode('signup')}>Pas encore de compte ? Inscrivez-vous</button>
              <button className="link" onClick={() => setMode('reset')}>Mot de passe oublié ?</button>
            </>
          ) : <button className="link" onClick={() => setMode('login')}>J'ai déjà un compte</button>}
        </div>
      </div>
    </div>
  )
}

function traduire(m) {
  if (/Invalid login/i.test(m)) return 'E-mail ou mot de passe incorrect.'
  if (/not confirmed/i.test(m)) return 'Votre adresse e-mail n\'est pas encore confirmée : cliquez sur le lien reçu par e-mail.'
  if (/already registered/i.test(m)) return 'Un compte existe déjà avec cette adresse.'
  if (/provider is not enabled/i.test(m)) return 'La connexion Google n\'est pas encore activée.'
  return m
}
