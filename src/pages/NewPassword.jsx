import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth.jsx'

export default function NewPassword() {
  const { setRecovery } = useAuth()
  const nav = useNavigate()
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    const { error } = await supabase.auth.updateUser({ password: pw })
    if (error) return setErr(error.message)
    setRecovery(false)
    nav('/compte')
  }
  return (
    <div className="page narrow">
      <form className="card auth-card form" onSubmit={submit}>
        <h1 className="page-title">Nouveau mot de passe</h1>
        <label>Mot de passe<input className="input" type="password" minLength={6} required value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></label>
        {err && <p className="error">{err}</p>}
        <button className="btn btn-block">Enregistrer</button>
      </form>
    </div>
  )
}
