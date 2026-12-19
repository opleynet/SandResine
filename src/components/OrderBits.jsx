import { STATUS, euro, CARRIERS, trackingLink } from '../lib/supabase'

export function StatusBadge({ status }) {
  const s = STATUS[status] || { label: status, icon: '' }
  return <span className={`status status-${status}`}>{s.icon} {s.label}</span>
}

export function Steps({ status }) {
  if (status === 'annule') return <div className="steps cancelled">Commande annulée</div>
  const order = ['en_cours', 'en_livraison', 'livre']
  const idx = order.indexOf(status)
  return (
    <div className="steps">
      {order.map((k, i) => (
        <div key={k} className={i <= idx ? 'step done' : 'step'}><span className="dot">{i + 1}</span>{STATUS[k].label}</div>
      ))}
    </div>
  )
}

export function Items({ items }) {
  return (
    <table className="items">
      <tbody>
        {items.map((it) => (
          <tr key={it.id}>
            <td>
              <strong>{it.product_name}</strong> <span className="muted">· {it.price_label}</span>
              {(it.options || []).map((o, i) => <div key={i} className="small">+ {o.label}{o.text ? ` : « ${o.text} »` : ''}</div>)}
            </td>
            <td className="nowrap">{it.quantity} × {euro(it.unit_price)}</td>
            <td className="nowrap right"><strong>{euro(it.line_total)}</strong></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function Tracking({ order }) {
  if (!order.tracking_number) return null
  const link = trackingLink(order)
  return (
    <div className="tracking">
      📦 {CARRIERS[order.carrier]?.label || 'Colis'} · N° <strong>{order.tracking_number}</strong>
      {link && <> · <a href={link} target="_blank" rel="noreferrer">Suivre mon colis</a></>}
    </div>
  )
}
