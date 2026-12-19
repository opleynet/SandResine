import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, dateFr } from '../lib/supabase'
import { useAuth } from '../lib/auth.jsx'
import Stars from '../components/Stars.jsx'

export default function Guestbook() {
  const { user, profile } = useAuth()
  const [list, setList] = useState(null)
  const [msg, setMsg] = useState('')
  const [rating, setRating] = useState(5)
  const [name, setName] = useState('')
  const [info, setInfo] = useState('')

  const load = () => supabase.from('sr_guestbook').select('*').eq('approved', true).order('created_at', { ascending: false }).then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  useEffect(() => { if (profile?.full_name) setName(profile.full_name) }, [profile])

  const send = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('sr_guestbook').insert({ user_id: user.id, author_name: name.trim() || 'Anonyme', message: msg.trim(), rating })
    if (error) return setInfo(error.message)
    setMsg(''); setInfo('Merci pour votre petit mot ♡'); load()
  }

  return (
    <div className="page">
      <h1 className="page-title">Livre d'or</h1>
      <p className="center muted">Un mot doux, un avis sur votre création ? Laissez votre trace ici ♡</p>
      <div className="card guest-form">
        {user ? (
          <form onSubmit={send} className="form">
            <div className="row2">
              <label>Votre nom<input className="input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} /></label>
              <label>Votre note<Stars value={rating} onChange={setRating} /></label>
            </div>
            <label>Votre message<textarea className="input" rows="4" value={msg} onChange={(e) => setMsg(e.target.value)} required minLength={2} maxLength={2000} /></label>
            {info && <p className="success">{info}</p>}
            <button className="btn">Signer le livre d'or</button>
          </form>
        ) : <p className="center"><Link to="/connexion" state={{ from: '/livre-dor' }} className="btn">Connectez-vous pour signer le livre d'or</Link></p>}
      </div>
      {!list ? <div className="loader" /> : (
        <div className="guest-list">
          {list.length === 0 && <p className="center muted">Soyez la première personne à signer ♡</p>}
          {list.map((r) => (
            <div key={r.id} className="card review">
              <div className="review-top"><strong>{r.author_name}</strong>{r.rating && <Stars value={r.rating} />}</div>
              <p className="review-msg">{r.message}</p>
              <p className="review-author">{dateFr(r.created_at)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
