import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase, euro } from '../lib/supabase'
import { useCart } from '../lib/cart.jsx'
import { useAuth } from '../lib/auth.jsx'

export default function Cart() {
  const { items, setQty, remove, clear, total } = useCart()
  const { user, profile } = useAuth()
  const nav = useNavigate()
  const [ship, setShip] = useState({ full_name: '', phone: '', address: '', postal_code: '', city: '', country: 'France', note: '' })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState(null)

  useEffect(() => {
    if (profile) setShip((s) => ({ ...s, ...Object.fromEntries(['full_name', 'phone', 'address', 'postal_code', 'city', 'country'].map((k) => [k, profile[k] || s[k]])) }))
  }, [profile])

  const order = async (e) => {
    e.preventDefault()
    setErr(''); setBusy(true)
    const payload = items.map((i) => ({ product_id: i.product_id, price_id: i.price_id, quantity: i.quantity, options: i.options.map((o) => ({ id: o.id, text: o.text })) }))
    const { data, error } = await supabase.rpc('sr_place_order', { p_items: payload, p_shipping: ship })
    setBusy(false)
    if (error) return setErr(error.message)
    await supabase.from('sr_profiles').update({ full_name: ship.full_name, phone: ship.phone, address: ship.address, postal_code: ship.postal_code, city: ship.city, country: ship.country, updated_at: new Date().toISOString() }).eq('id', user.id)
    clear()
    setDone(data)
  }

  if (done) return (
    <div className="page center">
      <div className="card done-card">
        <h1>Merci pour votre commande ♡</h1>
        <p>Votre commande <strong>{done.order_number}</strong> d'un montant de <strong>{euro(done.total)}</strong> est bien enregistrée.</p>
        <p>Je vous recontacte très vite pour le règlement et la réalisation de vos créations. Vous pouvez suivre son avancement et votre numéro de colis depuis votre compte.</p>
        <button className="btn" onClick={() => nav('/compte')}>Suivre ma commande</button>
      </div>
    </div>
  )

  if (!items.length) return (
    <div className="page center"><h1 className="page-title">Mon panier</h1><p className="muted">Votre panier est vide pour le moment.</p><Link to="/boutique" className="btn">Découvrir la boutique</Link></div>
  )

  const f = (k) => ({ value: ship[k] || '', onChange: (e) => setShip({ ...ship, [k]: e.target.value }) })
  return (
    <div className="page">
      <h1 className="page-title">Mon panier</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {items.map((i) => (
            <div key={i.key} className="card cart-item">
              <div className="cart-img" style={i.image ? { backgroundImage: `url(${i.image})` } : undefined}>{!i.image && '✿'}</div>
              <div className="cart-info">
                <Link to={`/produit/${i.product_id}`} className="cart-name">{i.name}</Link>
                <div className="muted small">{i.price_label}</div>
                {i.options.map((o) => <div key={o.id} className="small">+ {o.label}{o.text ? ` : « ${o.text} »` : ''} ({euro(o.price)})</div>)}
                <div className="qty small-qty">
                  <button onClick={() => setQty(i.key, i.quantity - 1)}>−</button><span>{i.quantity}</span><button onClick={() => setQty(i.key, i.quantity + 1)}>+</button>
                </div>
              </div>
              <div className="cart-right">
                <strong>{euro(i.unit_price * i.quantity)}</strong>
                <button className="link danger" onClick={() => remove(i.key)}>Retirer</button>
              </div>
            </div>
          ))}
          <div className="cart-total">Total : <strong>{euro(total)}</strong></div>
        </div>

        <div className="card checkout">
          <h2>Livraison</h2>
          {!user ? (
            <>
              <p>Connectez-vous ou créez votre compte pour valider votre commande et suivre sa livraison.</p>
              <Link to="/connexion" state={{ from: '/panier' }} className="btn btn-block">Me connecter</Link>
            </>
          ) : (
            <form onSubmit={order} className="form">
              <label>Nom complet<input className="input" required {...f('full_name')} /></label>
              <label>Téléphone<input className="input" type="tel" {...f('phone')} /></label>
              <label>Adresse<input className="input" required {...f('address')} /></label>
              <div className="row2">
                <label>Code postal<input className="input" required {...f('postal_code')} /></label>
                <label>Ville<input className="input" required {...f('city')} /></label>
              </div>
              <label>Pays<input className="input" required {...f('country')} /></label>
              <label>Un message pour la créatrice ?<textarea className="input" rows="3" placeholder="Couleurs souhaitées, date limite…" {...f('note')} /></label>
              {err && <p className="error">{err}</p>}
              <button className="btn btn-block btn-lg" disabled={busy}>{busy ? 'Envoi…' : `Valider ma commande · ${euro(total)}`}</button>
              <p className="small muted">Le règlement se fait après validation de la commande, je vous contacte pour finaliser.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
