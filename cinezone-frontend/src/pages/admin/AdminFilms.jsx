import { useEffect, useState } from 'react'
import api from '../../services/api'

const EMPTY = { title: '', description: '', category: '', rating: '', year: '', posterUrl: '' }

export default function AdminFilms() {
  const [films, setFilms] = useState([])
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [tmdbId, setTmdbId] = useState('')
  const [msg, setMsg] = useState('')

  const charger = () => api.get('/films?limit=200&sort=title_asc').then(res => setFilms(res.data.films)).catch(err => console.log(err))

  useEffect(() => { charger() }, [])

  const ouvrirCreation = () => { setForm(EMPTY); setModal('form'); setSelected(null) }
  const ouvrirModif = (film) => { setForm(film); setModal('form'); setSelected(film) }
  const ouvrirSuppr = (film) => { setSelected(film); setModal('delete') }

  const sauvegarder = async (e) => {
    e.preventDefault()
    try {
      if (selected) await api.put(`/admin/films/${selected.id}`, form)
      else await api.post('/admin/films', form)
      setModal(null); charger()
    } catch (err) {
      console.log(err)
    }
  }

  const supprimerFilm = async () => {
    try {
      await api.delete(`/admin/films/${selected.id}`)
      setModal(null); charger()
    } catch (err) {
      console.log(err)
    }
  }

  const importerTmdb = async (e) => {
    e.preventDefault()
    try {
      await api.post('/admin/films/import-tmdb', { tmdbId: parseInt(tmdbId) })
      setTmdbId(''); setMsg('Film importé !'); charger()
      setTimeout(() => setMsg(''), 3000)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Erreur import')
    }
  }

  const f = (k) => e => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div className="admin-page">
      <h1>🛠️ Admin — Films ({films.length})</h1>

      <div className="admin-toolbar">
        <button className="btn-primary" onClick={ouvrirCreation}>+ Nouveau film</button>
        <form className="import-form" onSubmit={importerTmdb}>
          <input type="number" placeholder="ID TMDB" value={tmdbId}
            onChange={e => setTmdbId(e.target.value)} required />
          <button type="submit">Importer TMDB</button>
        </form>
        {msg && <span style={{ color: 'var(--accent)' }}>{msg}</span>}
      </div>

      <table className="admin-table">
        <thead>
          <tr><th>Poster</th><th>Titre</th><th>Catégorie</th><th>Note</th><th>Année</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {films.map(film => (
            <tr key={film.id}>
              <td><img src={film.posterUrl} alt="" width="40" style={{ borderRadius: 4 }} /></td>
              <td>{film.title}</td>
              <td>{film.category}</td>
              <td>{film.rating?.toFixed(1)}</td>
              <td>{film.year}</td>
              <td>
                <button onClick={() => ouvrirModif(film)} title="Modifier">✏️</button>
                <button onClick={() => ouvrirSuppr(film)} title="Supprimer">🗑️</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {modal === 'form' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{selected ? 'Modifier le film' : 'Nouveau film'}</h2>
            <form onSubmit={sauvegarder}>
              <input placeholder="Titre *" required value={form.title} onChange={f('title')} />
              <textarea placeholder="Description" value={form.description || ''} onChange={f('description')} />
              <input placeholder="Catégorie" value={form.category || ''} onChange={f('category')} />
              <input type="number" placeholder="Note (0–10)" min="0" max="10" step="0.1"
                value={form.rating || ''} onChange={f('rating')} />
              <input type="number" placeholder="Année" value={form.year || ''} onChange={f('year')} />
              <input placeholder="URL Poster" value={form.posterUrl || ''} onChange={f('posterUrl')} />
              <div className="modal-actions">
                <button type="button" onClick={() => setModal(null)}>Annuler</button>
                <button type="submit" className="btn-primary">Sauvegarder</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modal === 'delete' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Confirmer la suppression</h2>
            <p>Supprimer <strong>{selected?.title}</strong> ? Cette action est irréversible.</p>
            <div className="modal-actions">
              <button onClick={() => setModal(null)}>Annuler</button>
              <button className="btn-danger" onClick={supprimerFilm}>Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
