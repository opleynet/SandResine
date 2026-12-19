import { useEffect, useState } from 'react'
import { supabase, dateFr } from '../lib/supabase'
import Stars from '../components/Stars.jsx'

export default function GuestbookAdmin() {
  const [list, setList] = useState(null)
  const load = () => supabase.from('sr_guestbook').select('*').order('created_at', { ascending: false }).then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const toggle = async (r) => { await supabase.from('sr_guestbook').update({ approved: !r.approved }).eq('id', r.id); load() }
  const del = async (r) => { if (window.confirm('Supprimer ce message ?')) { await supabase.from('sr_guestbook').delete().eq('id', r.id); load() } }
  if (!list) return <div className="loader" />
  if (!list.length) return <p className="center muted">Aucun message pour le moment.</p>
  return list.map((r) => (
    <div key={r.id} className={r.approved ? 'card review' : 'card review hidden-msg'}>
      <div className="review-top"><strong>{r.author_name}</strong>{r.rating && <Stars value={r.rating} />}</div>
      <p className="review-msg">{r.message}</p>
      <p className="review-author">{dateFr(r.created_at)} {!r.approved && '· masqué'}</p>
      <div className="actions">
        <button className="btn btn-sm btn-ghost" onClick={() => toggle(r)}>{r.approved ? 'Masquer' : 'Afficher'}</button>
        <button className="btn btn-sm btn-danger" onClick={() => del(r)}>Supprimer</button>
      </div>
    </div>
  ))
}
