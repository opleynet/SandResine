import { useState } from 'react'
import { supabase, euro, dateFr, STATUS, CARRIERS, trackingLink } from '../lib/supabase'
import { StatusBadge, Items } from '../components/OrderBits.jsx'

export default function Orders({ orders, reload }) {
  const [filter, setFilter] = useState('en_cours')
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState(null)

  const s = q.trim().toLowerCase()
  const shown = orders.filter((o) => (filter === 'all' || o.status === filter) &&
    (!s || [o.order_number, o.customer_name, o.customer_email, o.tracking_number, o.city].some((v) => v?.toLowerCase().includes(s))))
  const n = (k) => orders.filter((o) => o.status === k).length

  return (
    <>
      <div className="toolbar">
        <div className="chips">
          {Object.entries(STATUS).map(([k, st]) => <button key={k} className={filter === k ? 'chip active' : 'chip'} onClick={() => setFilter(k)}>{st.icon} {st.label} ({n(k)})</button>)}
          <button className={filter === 'all' ? 'chip active' : 'chip'} onClick={() => setFilter('all')}>Toutes ({orders.length})</button>
        </div>
        <input className="input search" placeholder="Rechercher : n°, client, colis…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {filter === 'en_livraison' && shown.length > 0 && <Parcels orders={shown} reload={reload} />}

      {shown.length === 0 ? <p className="center muted">Aucune commande.</p> : shown.map((o) => (
        <OrderRow key={o.id} o={o} open={openId === o.id} toggle={() => setOpenId(openId === o.id ? null : o.id)} reload={reload} />
      ))}
    </>
  )
}

function Parcels({ orders, reload }) {
  return (
    <div className="card parcels">
      <h2>📦 Colis en cours de livraison</h2>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Commande</th><th>Client</th><th>Transporteur</th><th>N° de colis</th><th>Expédiée le</th><th></th></tr></thead>
          <tbody>{orders.map((o) => <ParcelRow key={o.id} o={o} reload={reload} />)}</tbody>
        </table>
      </div>
    </div>
  )
}

function ParcelRow({ o, reload }) {
  const [carrier, setCarrier] = useState(o.carrier || 'colissimo')
  const [num, setNum] = useState(o.tracking_number || '')
  const dirty = carrier !== (o.carrier || 'colissimo') || num !== (o.tracking_number || '')
  const save = async () => { const { error } = await supabase.from('sr_orders').update({ carrier, tracking_number: num.trim() || null }).eq('id', o.id); if (error) alert(error.message); else reload() }
  const delivered = async () => { const { error } = await supabase.from('sr_orders').update({ status: 'livre' }).eq('id', o.id); if (error) alert(error.message); else reload() }
  const link = trackingLink({ ...o, carrier, tracking_number: num })
  return (
    <tr>
      <td><strong>{o.order_number}</strong></td>
      <td>{o.customer_name}<div className="muted small">{o.postal_code} {o.city}</div></td>
      <td><select className="input" value={carrier} onChange={(e) => setCarrier(e.target.value)}>{Object.entries(CARRIERS).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</select></td>
      <td><input className="input" value={num} onChange={(e) => setNum(e.target.value)} placeholder="N° de suivi" />{link && !dirty && <a className="small" href={link} target="_blank" rel="noreferrer">Suivre ↗</a>}</td>
      <td className="nowrap">{dateFr(o.shipped_at)}</td>
      <td className="nowrap">{dirty ? <button className="btn btn-sm" onClick={save}>Enregistrer</button> : <button className="btn btn-sm btn-ghost" onClick={delivered}>Marquer livrée</button>}</td>
    </tr>
  )
}

function OrderRow({ o, open, toggle, reload }) {
  const [carrier, setCarrier] = useState(o.carrier || 'colissimo')
  const [num, setNum] = useState(o.tracking_number || '')
  const [url, setUrl] = useState(o.tracking_url || '')
  const [note, setNote] = useState(o.admin_note || '')
  const [busy, setBusy] = useState(false)

  const update = async (patch) => {
    setBusy(true)
    const { error } = await supabase.from('sr_orders').update(patch).eq('id', o.id)
    setBusy(false)
    if (error) alert(error.message); else reload()
  }
  const ship = () => {
    if (!num.trim() && !window.confirm('Aucun numéro de colis saisi. Passer quand même en livraison ?')) return
    update({ status: 'en_livraison', carrier, tracking_number: num.trim() || null, tracking_url: url.trim() || null, admin_note: note })
  }
  const setStatus = (status) => {
    if (status === 'annule' && !window.confirm(`Annuler la commande ${o.order_number} ?`)) return
    update({ status })
  }

  return (
    <div className={open ? 'card order admin-order open' : 'card order admin-order'}>
      <button className="order-head clickable" onClick={toggle}>
        <div><strong>{o.order_number}</strong> · {o.customer_name || o.customer_email}<div className="muted small">{dateFr(o.created_at)} · {o.sr_order_items.length} article(s){o.tracking_number ? ` · 📦 ${o.tracking_number}` : ''}</div></div>
        <div className="order-head-right"><strong>{euro(o.total)}</strong><StatusBadge status={o.status} /></div>
      </button>
      {open && (
        <div className="order-body">
          <div className="cols">
            <div>
              <h3>Client</h3>
              <p>{o.customer_name}<br />{o.customer_email}<br />{o.phone}</p>
              <p>{o.address}<br />{o.postal_code} {o.city}<br />{o.country}</p>
              {o.customer_note && <p className="note">💬 {o.customer_note}</p>}
            </div>
            <div>
              <h3>Colis</h3>
              <label>Transporteur<select className="input" value={carrier} onChange={(e) => setCarrier(e.target.value)}>{Object.entries(CARRIERS).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</select></label>
              <label>N° de suivi<input className="input" value={num} onChange={(e) => setNum(e.target.value)} /></label>
              <label>Lien de suivi (facultatif, sinon automatique)<input className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" /></label>
              <label>Note interne<textarea className="input" rows="2" value={note} onChange={(e) => setNote(e.target.value)} /></label>
              <button className="btn btn-sm btn-ghost" disabled={busy} onClick={() => update({ carrier, tracking_number: num.trim() || null, tracking_url: url.trim() || null, admin_note: note })}>Enregistrer</button>
            </div>
          </div>
          <Items items={o.sr_order_items} />
          <div className="actions">
            {o.status === 'en_cours' && <button className="btn" disabled={busy} onClick={ship}>🚚 Expédier</button>}
            {o.status === 'en_livraison' && <button className="btn" disabled={busy} onClick={() => setStatus('livre')}>🎀 Marquer livrée</button>}
            {o.status !== 'en_cours' && <button className="btn btn-ghost" disabled={busy} onClick={() => setStatus('en_cours')}>Remettre en cours</button>}
            {o.status === 'livre' || o.status === 'annule' ? null : <button className="btn btn-danger" disabled={busy} onClick={() => setStatus('annule')}>Annuler</button>}
          </div>
          <p className="muted small">
            {o.shipped_at && <>Expédiée le {dateFr(o.shipped_at)}. </>}
            {o.delivered_at && <>Livrée le {dateFr(o.delivered_at)}. </>}
            {o.cancelled_at && <>Annulée le {dateFr(o.cancelled_at)}.</>}
          </p>
        </div>
      )}
    </div>
  )
}
