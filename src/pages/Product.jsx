import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { supabase, euro } from '../lib/supabase'
import { useCart } from '../lib/cart.jsx'

export default function Product() {
  const { id } = useParams()
  const nav = useNavigate()
  const { add } = useCart()
  const [p, setP] = useState(undefined)
  const [img, setImg] = useState(0)
  const [priceId, setPriceId] = useState('')
  const [opts, setOpts] = useState({})
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    supabase.from('sr_products').select('*, sr_categories(id,name), sr_product_prices(*), sr_product_options(*)').eq('id', id).maybeSingle()
      .then(({ data }) => {
        if (data) {
          data.sr_product_prices.sort((a, b) => a.position - b.position)
          data.sr_product_options.sort((a, b) => a.position - b.position)
          setPriceId(data.sr_product_prices[0]?.id || '')
        }
        setP(data)
      })
  }, [id])

  if (p === undefined) return <div className="page"><div className="loader" /></div>
  if (!p) return <div className="page center"><p>Produit introuvable.</p><Link to="/boutique" className="btn">Retour à la boutique</Link></div>

  const price = p.sr_product_prices.find((x) => x.id === priceId)
  const chosen = p.sr_product_options.filter((o) => opts[o.id]?.on)
  const unit = (price ? Number(price.price) : 0) + chosen.reduce((s, o) => s + Number(o.price), 0)

  const submit = () => {
    setErr('')
    if (!price) return setErr('Choisissez une taille ou un modèle.')
    const missing = chosen.find((o) => o.needs_text && !opts[o.id]?.text?.trim())
    if (missing) return setErr(`Précisez le texte pour « ${missing.label} ».`)
    add({
      product_id: p.id, name: p.name, image: p.images?.[0] || '', price_id: price.id, price_label: price.label,
      options: chosen.map((o) => ({ id: o.id, label: o.label, price: Number(o.price), text: o.needs_text ? opts[o.id].text.trim() : undefined })),
      unit_price: unit, quantity: qty,
    })
    setAdded(true)
  }

  return (
    <div className="page">
      <p className="crumbs"><Link to="/boutique">Boutique</Link> › <Link to={`/boutique/${p.sr_categories?.id}`}>{p.sr_categories?.name}</Link> › {p.name}</p>
      <div className="product">
        <div className="gallery">
          {img === p.images.length && p.video_url ? (
            <video className="gallery-main gallery-video" src={p.video_url} controls autoPlay muted playsInline />
          ) : (
            <div className="gallery-main" style={p.images?.[img] ? { backgroundImage: `url(${p.images[img]})` } : undefined}>{!p.images?.length && <span>✿</span>}</div>
          )}
          {(p.images?.length > 1 || p.video_url) && (
            <div className="thumbs">
              {p.images.map((u, i) => <button key={u} className={i === img ? 'thumb active' : 'thumb'} style={{ backgroundImage: `url(${u})` }} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`} />)}
              {p.video_url && <button className={img === p.images.length ? 'thumb thumb-video active' : 'thumb thumb-video'} onClick={() => setImg(p.images.length)} aria-label="Vidéo">▶</button>}
            </div>
          )}
        </div>
        <div className="product-info">
          <h1>{p.name}</h1>
          <p className="price big">{euro(unit)}</p>
          {p.description && <p className="desc">{p.description}</p>}

          {p.sr_product_prices.length > 0 && (
            <fieldset className="box">
              <legend>Taille / modèle</legend>
              {p.sr_product_prices.map((x) => (
                <label key={x.id} className={x.id === priceId ? 'choice active' : 'choice'}>
                  <input type="radio" name="price" checked={x.id === priceId} onChange={() => setPriceId(x.id)} />
                  <span>{x.label}</span><strong>{euro(x.price)}</strong>
                </label>
              ))}
            </fieldset>
          )}

          {p.sr_product_options.length > 0 && (
            <fieldset className="box">
              <legend>Personnalisation</legend>
              {p.sr_product_options.map((o) => (
                <div key={o.id}>
                  <label className={opts[o.id]?.on ? 'choice active' : 'choice'}>
                    <input type="checkbox" checked={!!opts[o.id]?.on} onChange={(e) => setOpts({ ...opts, [o.id]: { ...opts[o.id], on: e.target.checked } })} />
                    <span>{o.label}</span><strong>{Number(o.price) > 0 ? `+ ${euro(o.price)}` : 'offert'}</strong>
                  </label>
                  {o.needs_text && opts[o.id]?.on && (
                    <input className="input option-text" placeholder={o.text_hint || 'Votre texte'} maxLength={300}
                      value={opts[o.id]?.text || ''} onChange={(e) => setOpts({ ...opts, [o.id]: { ...opts[o.id], text: e.target.value } })} />
                  )}
                </div>
              ))}
            </fieldset>
          )}

          <div className="buy-row">
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button><span>{qty}</span><button onClick={() => setQty(Math.min(99, qty + 1))}>+</button>
            </div>
            <button className="btn btn-lg" onClick={submit}>Ajouter au panier · {euro(unit * qty)}</button>
          </div>
          {err && <p className="error">{err}</p>}
          {added && <p className="success">Ajouté au panier ♡ <button className="link" onClick={() => nav('/panier')}>Voir mon panier</button></p>}
        </div>
      </div>
    </div>
  )
}
