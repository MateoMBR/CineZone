import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // ferme le menu sur changement de page
  useEffect(() => { setOpen(false) }, [location.pathname])

  // bloque le scroll body quand menu ouvert
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const fermer = () => setOpen(false)

  return (
    <nav className={`navbar${scrolled ? ' scrolled' : ''}${open ? ' nav-open' : ''}`}>
      <Link to="/" className="navbar-logo" onClick={fermer}>
        Ciné<span>Zone</span>
      </Link>

      {/* burger button */}
      <button
        className="burger"
        onClick={() => setOpen(p => !p)}
        aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
        aria-expanded={open}
      >
        <span />
        <span />
        <span />
      </button>

      {/* overlay mobile */}
      {open && <div className="nav-overlay" onClick={fermer} aria-hidden="true" />}

      <div className={`navbar-links${open ? ' is-open' : ''}`}>
        <Link to="/films" onClick={fermer}>Catalogue</Link>
        <Link to="/chat" onClick={fermer}>Assistant</Link>
        {user ? (
          <>
            <Link to="/profil" onClick={fermer}>Profil</Link>
            {user.role === 'admin' && <Link to="/admin/films" onClick={fermer}>Admin</Link>}
            <button onClick={() => { logout(); navigate('/'); fermer() }}>Déconnexion</button>
          </>
        ) : (
          <>
            <Link to="/login" onClick={fermer}>Connexion</Link>
            <Link to="/register" className="nav-cta" onClick={fermer}>Rejoindre</Link>
          </>
        )}
      </div>
    </nav>
  )
}
