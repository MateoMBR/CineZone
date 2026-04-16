import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [erreur, setErreur] = useState('')

  const sInscrire = async (e) => {
    e.preventDefault()
    setErreur('')
    if (form.password !== form.confirm)
      return setErreur('Les mots de passe ne correspondent pas')
    try {
      await register(form.username, form.email, form.password)
      navigate('/')
    } catch (err) {
      const errors = err.response?.data?.errors
      setErreur(errors ? errors[0].msg : err.response?.data?.message || "Erreur lors de l'inscription")
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Créer un compte</h1>
        <p className="auth-sub">Rejoignez la communauté CinéZone.</p>
        {erreur && <div className="error-msg">{erreur}</div>}
        <form onSubmit={sInscrire}>
          <div className="auth-field">
            <label>Nom d'utilisateur</label>
            <input type="text" placeholder="3 à 30 caractères" required
              value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
          </div>
          <div className="auth-field">
            <label>Adresse email</label>
            <input type="email" placeholder="vous@exemple.com" required
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="auth-field">
            <label>Mot de passe</label>
            <input type="password" placeholder="8+ car., 1 majuscule, 1 chiffre" required
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          </div>
          <div className="auth-field">
            <label>Confirmer le mot de passe</label>
            <input type="password" placeholder="••••••••" required
              value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary">Créer mon compte</button>
        </form>
        <div className="auth-footer">
          Déjà membre ? <Link to="/login">Se connecter</Link>
        </div>
      </div>
    </div>
  )
}
