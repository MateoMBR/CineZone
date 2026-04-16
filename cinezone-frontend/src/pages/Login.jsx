import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [erreur, setErreur] = useState('')

  const seConnecter = async (e) => {
    e.preventDefault()
    setErreur('')
    try {
      await login(form.email, form.password)
      navigate('/')
    } catch (err) {
      setErreur(err.response?.data?.message || 'Identifiants incorrects')
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Connexion</h1>
        <p className="auth-sub">Content de vous revoir.</p>
        {erreur && <div className="error-msg">{erreur}</div>}
        <form onSubmit={seConnecter}>
          <div className="auth-field">
            <label>Adresse email</label>
            <input type="email" placeholder="vous@exemple.com" required
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="auth-field">
            <label>Mot de passe</label>
            <input type="password" placeholder="••••••••" required
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary">Se connecter</button>
        </form>
        <div className="auth-footer">
          Pas encore de compte ? <Link to="/register">S'inscrire</Link>
        </div>
      </div>
    </div>
  )
}
