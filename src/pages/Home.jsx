import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, dateFr } from '../lib/supabase'
import Stars from '../components/Stars.jsx'

export default function Home() {
  const [cats, setCats] = useState([])
  const [reviews, setReviews] = useState([])
  useEffect(() => {
    supabase.from('sr_categories').select('*').eq('active', true).order('position').limit(6).then(({ data }) => setCats(data || []))
    supabase.from('sr_guestbook').select('*').eq('approved', true).order('created_at', { ascending: false }).limit(3).then(({ data }) => setReviews(data || []))
  }, [])

  return (
    <>
      <section className="hero">
        <div className="hero-bubbles" aria-hidden="true"><span /><span /><span /><span /><span /></div>
        <div className="hero-content">
          <p className="hero-kicker">Créations faites main ✿ personnalisées pour vous</p>
          <h1 className="hero-title">SandRésine</h1>
          <p className="hero-text">Des objets en résine uniques, pailletés, fleuris et façonnés à la main pour sublimer votre quotidien ou faire plaisir à ceux que vous aimez.</p>
          <div className="hero-actions">
            <Link to="/boutique" className="btn btn-lg">Découvrir la boutique</Link>
            <Link to="/livre-dor" className="btn btn-ghost btn-lg">Lire le livre d'or</Link>
          </div>
        </div>
      </section>

      <section className="page">
        <div className="intro">
          <div className="intro-card">
            <h2>Bienvenue dans mon atelier ♡</h2>
            <p>Derrière SandRésine, il y a une passion : créer à la main, dans mon petit atelier, des pièces qui ont du sens pour vous. Porte-clés, bijoux, déco, cadeaux de naissance ou de mariage : chaque création est coulée, poncée et finie avec soin.</p>
            <p>Prénoms, couleurs, paillettes, fleurs séchées… Vous choisissez vos options de personnalisation et je donne vie à votre idée. Chaque objet est unique, comme vous.</p>
          </div>
          <div className="features">
            <div className="feature"><span>✋</span><h3>Fait main</h3><p>Chaque pièce est réalisée à la main, une par une.</p></div>
            <div className="feature"><span>✨</span><h3>Personnalisable</h3><p>Prénoms, couleurs, inclusions : à votre image.</p></div>
            <div className="feature"><span>📦</span><h3>Suivi de colis</h3><p>Suivez votre commande depuis votre compte.</p></div>
          </div>
        </div>

        {cats.length > 0 && (
          <>
            <h2 className="section-title">Mes collections</h2>
            <div className="grid">
              {cats.map((c) => (
                <Link key={c.id} to={`/boutique/${c.id}`} className="card cat-card">
                  <div className="card-img" style={c.image_url ? { backgroundImage: `url(${c.image_url})` } : undefined}>{!c.image_url && <span>✿</span>}</div>
                  <div className="card-body"><h3>{c.name}</h3>{c.description && <p>{c.description}</p>}</div>
                </Link>
              ))}
            </div>
          </>
        )}

        {reviews.length > 0 && (
          <>
            <h2 className="section-title">Ils ont adoré</h2>
            <div className="grid">
              {reviews.map((r) => (
                <div key={r.id} className="card review">
                  {r.rating && <Stars value={r.rating} />}
                  <p className="review-msg">« {r.message} »</p>
                  <p className="review-author">{r.author_name} · {dateFr(r.created_at)}</p>
                </div>
              ))}
            </div>
            <p className="center"><Link to="/livre-dor" className="btn btn-ghost">Voir tout le livre d'or</Link></p>
          </>
        )}
      </section>
    </>
  )
}
