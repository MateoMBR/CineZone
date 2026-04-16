import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
      <Link to="/" className="navbar-logo">
        Ciné<span>Zone</span>
      </Link>
      <div className="navbar-links">
        <Link to="/films">Catalogue</Link>
        <Link to="/chat">Assistant</Link>
        {user ? (
          <>
            <Link to="/profil">Profil</Link>
            {user.role === 'admin' && <Link to="/admin/films">Admin</Link>}
            <button onClick={() => { logout(); navigate('/') }}>Déconnexion</button>
          </>
        ) : (
          <>
            <Link to="/login">Connexion</Link>
            <Link to="/register" className="nav-cta">Rejoindre</Link>
          </>
        )}
      </div>
    </nav>
  )
}
