import { useEffect, useState } from 'react'
import { Routes, Route, NavLink, Link, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from './lib/auth.jsx'
import { useCart } from './lib/cart.jsx'
import Home from './pages/Home.jsx'
import Shop from './pages/Shop.jsx'
import Product from './pages/Product.jsx'
import Cart from './pages/Cart.jsx'
import Login from './pages/Login.jsx'
import Account from './pages/Account.jsx'
import Guestbook from './pages/Guestbook.jsx'
import Admin from './admin/Admin.jsx'
import NewPassword from './pages/NewPassword.jsx'

function Header() {
  const { user, isAdmin } = useAuth()
  const { count } = useCart()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => { setOpen(false) }, [loc.pathname])
  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">SandRésine</Link>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>☰</button>
        <nav className={open ? 'nav open' : 'nav'}>
          <NavLink to="/" end>Accueil</NavLink>
          <NavLink to="/boutique">Boutique</NavLink>
          <NavLink to="/livre-dor">Livre d'or</NavLink>
          {user ? <NavLink to="/compte">Mon compte</NavLink> : <NavLink to="/connexion">Connexion</NavLink>}
          {isAdmin && <NavLink to="/admin" className="nav-admin">Tableau de bord</NavLink>}
          <NavLink to="/panier" className="nav-cart">
            Panier {count > 0 && <span className="badge-count">{count}</span>}
          </NavLink>
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-logo">SandRésine</div>
      <p>Créations en résine faites main avec amour ♡ Chaque pièce est unique.</p>
      <p className="small">© {new Date().getFullYear()} SandRésine · <Link to="/livre-dor">Livre d'or</Link> · <Link to="/boutique">Boutique</Link></p>
    </footer>
  )
}

function RequireAuth({ children, admin }) {
  const { user, isAdmin, ready } = useAuth()
  const loc = useLocation()
  if (!ready) return <div className="page"><div className="loader" /></div>
  if (!user) return <Navigate to="/connexion" state={{ from: loc.pathname }} replace />
  if (admin && !isAdmin) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const { recovery } = useAuth()
  const loc = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  if (recovery && loc.pathname !== '/nouveau-mot-de-passe') return <Navigate to="/nouveau-mot-de-passe" replace />
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/boutique" element={<Shop />} />
          <Route path="/boutique/:catId" element={<Shop />} />
          <Route path="/produit/:id" element={<Product />} />
          <Route path="/panier" element={<Cart />} />
          <Route path="/connexion" element={<Login />} />
          <Route path="/nouveau-mot-de-passe" element={<NewPassword />} />
          <Route path="/livre-dor" element={<Guestbook />} />
          <Route path="/compte" element={<RequireAuth><Account /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth admin><Admin /></RequireAuth>} />
          <Route path="*" element={<div className="page center"><h1>Oups !</h1><p>Cette page n'existe pas.</p><Link className="btn" to="/">Retour à l'accueil</Link></div>} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
