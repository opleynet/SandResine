import { useEffect, useState } from 'react'
import { supabase, euro, dateFr, STATUS } from '../lib/supabase'
import { useAuth } from '../lib/auth.jsx'
import { StatusBadge, Steps, Items, Tracking } from '../components/OrderBits.jsx'

export default function Account() {
  const { user, profile, setProfile, signOut } = useAuth()
  const [tab, setTab] = useState('orders')
  const [orders, setOrders] = useState(null)
  const [filter, setFilter] = useState('all')
  const [form, setForm] = useState({})
  const [saved, setSaved] = useState('')

  const load = () => supabase.from('sr_orders').select('*, sr_order_items(*)').eq('user_id', user.id).order('created_at', { ascending: false }).then(({ data }) => setOrders(data || []))
  useEffect(() => { load() }, []) // eslint-disable-line
  useEffect(() => { if (profile) setForm(profile) }, [profile])

  const cancel = async (o) => {
    if (!window.confirm(`Annuler la commande ${o.order_number} ?`)) return
    const { error } = await supabase.rpc('sr_cancel_order', { p_order: o.id })
    if (error) alert(error.message); else load()
  }

  const save = async (e) => {
    e.preventDefault()
    const { full_name, phone, address, postal_code, city, country } = form
    const { data, error } = await supabase.from('sr_profiles').update({ full_name, phone, address, postal_code, city, country, updated_at: new Date().toISOString() }).eq('id', user.id).select().single()
    if (error) setSaved(error.message); else { setProfile(data); setSaved('Informations enregistrées ♡') }
  }

  const f = (k) => ({ value: form[k] || '', onChange: (e) => setForm({ ...form, [k]: e.target.value }) })
  const shown = (orders || []).filter((o) => filter === 'all' || o.status === filter)
  const count = (s) => (orders || []).filter((o) => o.status === s).length

  return (
    <div className="page">
      <h1 className="page-title">Bonjour {profile?.full_name?.split(' ')[0] || ''} ♡</h1>
      <div className="tabs">
        <button className={tab === 'orders' ? 'tab active' : 'tab'} onClick={() => setTab('orders')}>Mes commandes</button>
        <button className={tab === 'profile' ? 'tab active' : 'tab'} onClick={() => setTab('profile')}>Mes informations</button>
        <button className="tab" onClick={signOut}>Déconnexion</button>
      </div>

      {tab === 'orders' && (
        <>
          <div className="chips">
            <button className={filter === 'all' ? 'chip active' : 'chip'} onClick={() => setFilter('all')}>Toutes ({orders?.length || 0})</button>
            {Object.entries(STATUS).map(([k, s]) => <button key={k} className={filter === k ? 'chip active' : 'chip'} onClick={() => setFilter(k)}>{s.label} ({count(k)})</button>)}
          </div>
          {!orders ? <div className="loader" /> : shown.length === 0 ? <p className="center muted">Aucune commande ici.</p> : shown.map((o) => (
            <div key={o.id} className="card order">
              <div className="order-head">
                <div><strong>Commande {o.order_number}</strong><div className="muted small">Passée le {dateFr(o.created_at)}</div></div>
                <StatusBadge status={o.status} />
              </div>
              <Steps status={o.status} />
              <Tracking order={o} />
              <Items items={o.sr_order_items} />
              <div className="order-foot">
                <span className="muted small">Livraison : {o.customer_name}, {o.address}, {o.postal_code} {o.city}</span>
                <strong>Total {euro(o.total)}</strong>
              </div>
              {o.status === 'en_cours' && <button className="link danger" onClick={() => cancel(o)}>Annuler cette commande</button>}
            </div>
          ))}
        </>
      )}

      {tab === 'profile' && (
        <form className="card form narrow-form" onSubmit={save}>
          <p className="muted small">Connecté avec {user.email}</p>
          <label>Nom complet<input className="input" {...f('full_name')} /></label>
          <label>Téléphone<input className="input" {...f('phone')} /></label>
          <label>Adresse<input className="input" {...f('address')} /></label>
          <div className="row2">
            <label>Code postal<input className="input" {...f('postal_code')} /></label>
            <label>Ville<input className="input" {...f('city')} /></label>
          </div>
          <label>Pays<input className="input" {...f('country')} /></label>
          {saved && <p className="success">{saved}</p>}
          <button className="btn">Enregistrer</button>
        </form>
      )}
    </div>
  )
}
