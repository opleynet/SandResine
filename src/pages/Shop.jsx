import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase, euro } from '../lib/supabase'

export default function Shop() {
  const { catId } = useParams()
  const [cats, setCats] = useState([])
  const [products, setProducts] = useState(null)

  useEffect(() => {
    supabase.from('sr_categories').select('*').eq('active', true).order('position').then(({ data }) => setCats(data || []))
  }, [])
  useEffect(() => {
    setProducts(null)
    let q = supabase.from('sr_products').select('*, sr_product_prices(price)').eq('active', true).order('position')
    if (catId) q = q.eq('category_id', catId)
    q.then(({ data }) => setProducts(data || []))
  }, [catId])

  const current = cats.find((c) => c.id === catId)
  return (
    <div className="page">
      <h1 className="page-title">{current ? current.name : 'La boutique'}</h1>
      {current?.description && <p className="center muted">{current.description}</p>}
      <div className="chips">
        <Link to="/boutique" className={!catId ? 'chip active' : 'chip'}>Tout voir</Link>
        {cats.map((c) => <Link key={c.id} to={`/boutique/${c.id}`} className={c.id === catId ? 'chip active' : 'chip'}>{c.name}</Link>)}
      </div>
      {!products ? <div className="loader" /> : products.length === 0 ? (
        <p className="center muted">Aucune création ici pour le moment… revenez bientôt ♡</p>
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
