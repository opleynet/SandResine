import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase, euro } from '../lib/supabase'

export default function Shop() {
  const { catId } = useParams()
  const [cats, setCats] = useState(null)
  const [products, setProducts] = useState(null)

  useEffect(() => {
    supabase.from('sr_categories').select('*, sr_products(count)').eq('active', true).eq('sr_products.active', true).order('position')
      .then(({ data }) => setCats(data || []))
  }, [])
  useEffect(() => {
    setProducts(null)
    if (!catId) return
    supabase.from('sr_products').select('*, sr_product_prices(price)').eq('active', true).eq('category_id', catId).order('position')
      .then(({ data }) => setProducts(data || []))
  }, [catId])

  if (!cats) return <div className="page"><div className="loader" /></div>

  // Page générale : les catégories
  if (!catId) return (
    <div className="page">
      <h1 className="page-title">La boutique</h1>
      <p className="center muted">Choisissez une collection pour découvrir ses créations ♡</p>
      {cats.length === 0 ? <p className="center muted">Aucune collection pour le moment… revenez bientôt ♡</p> : (
        <div className="grid">
          {cats.map((c) => {
            const n = c.sr_products?.[0]?.count || 0
            return (
              <Link key={c.id} to={`/boutique/${c.id}`} className="card cat-card">
                <div className="card-img" style={c.image_url ? { backgroundImage: `url(${c.image_url})` } : undefined}>{!c.image_url && <span>✿</span>}</div>
                <div className="card-body">
                  <h3>{c.name}</h3>
                  {c.description && <p>{c.description}</p>}
                  <p className="price">{n} création{n > 1 ? 's' : ''} ›</p>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )

  // Page d'une catégorie : ses produits
  const current = cats.find((c) => c.id === catId)
  return (
    <div className="page">
      <p className="crumbs"><Link to="/boutique">Boutique</Link> › {current?.name || 'Collection'}</p>
      <h1 className="page-title">{current ? current.name : 'Collection'}</h1>
      {current?.description && <p className="center muted">{current.description}</p>}
      <div className="chips">
        <Link to="/boutique" className="chip">← Toutes les collections</Link>
        {cats.map((c) => <Link key={c.id} to={`/boutique/${c.id}`} className={c.id === catId ? 'chip active' : 'chip'}>{c.name}</Link>)}
      </div>
      {!products ? <div className="loader" /> : products.length === 0 ? (
        <p className="center muted">Aucune création dans cette collection pour le moment… revenez bientôt ♡</p>
      ) : (
        <div className="grid">
          {products.map((p) => {
            const prices = (p.sr_product_prices || []).map((x) => Number(x.price))
            const min = prices.length ? Math.min(...prices) : null
            return (
              <Link key={p.id} to={`/produit/${p.id}`} className="card product-card">
                <div className="card-img" style={p.images?.[0] ? { backgroundImage: `url(${p.images[0]})` } : undefined}>{!p.images?.[0] && <span>✿</span>}</div>
                <div className="card-body">
                  <h3>{p.name}</h3>
                  {min !== null && <p className="price">{prices.length > 1 ? 'à partir de ' : ''}{euro(min)}</p>}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
