import { useEffect, useState } from 'react'
import { supabase, euro } from '../lib/supabase'
import Orders from './Orders.jsx'
import Catalog from './Catalog.jsx'
import GuestbookAdmin from './GuestbookAdmin.jsx'

export default function Admin() {
  const [tab, setTab] = useState('orders')
  const [orders, setOrders] = useState(null)
  const load = () => supabase.from('sr_orders').select('*, sr_order_items(*)').order('created_at', { ascending: false }).then(({ data, error }) => { if (error) alert(error.message); setOrders(data || []) })
  useEffect(() => { load() }, [])

  const o = orders || []
  const n = (s) => o.filter((x) => x.status === s).length
  const ca = o.filter((x) => x.status !== 'annule').reduce((s, x) => s + Number(x.total), 0)

  return (
    <div className="page wide">
      <h1 className="page-title">Tableau de bord</h1>
      <div className="stats">
        <div className="stat"><span>{n('en_cours')}</span>En cours</div>
        <div className="stat"><span>{n('en_livraison')}</span>En livraison</div>
        <div className="stat"><span>{n('livre')}</span>Livrées</div>
        <div className="stat"><span>{n('annule')}</span>Annulées</div>
        <div className="stat"><span>{euro(ca)}</span>Chiffre d'affaires</div>
      </div>
      <div className="tabs">
        <button className={tab === 'orders' ? 'tab active' : 'tab'} onClick={() => setTab('orders')}>Commandes</button>
        <button className={tab === 'catalog' ? 'tab active' : 'tab'} onClick={() => setTab('catalog')}>Catalogue</button>
        <button className={tab === 'guestbook' ? 'tab active' : 'tab'} onClick={() => setTab('guestbook')}>Livre d'or</button>
      </div>
      {tab === 'orders' && (orders ? <Orders orders={orders} reload={load} /> : <div className="loader" />)}
      {tab === 'catalog' && <Catalog />}
      {tab === 'guestbook' && <GuestbookAdmin />}
    </div>
  )
}
