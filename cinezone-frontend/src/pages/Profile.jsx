import { useEffect, useState } from 'react'
import api from '../services/api'
import FilmCard from '../components/FilmCard'

const TABS = ['Favoris', 'Watchlist', 'Notes', 'Historique']
const statutLabels = { a_voir: 'À voir', vu: 'Vu', abandonne: 'Abandonné' }

export default function Profile() {
  const [tab, setTab] = useState('Favoris')
  const [data, setData] = useState({ favoris: [], watchlist: [], notes: [], historique: [] })

  const chargerDonnees = () => Promise.all([
    api.get('/me/favorites'),
    api.get('/me/watchlist'),
    api.get('/me/ratings'),
    api.get('/me/history')
  ]).then(([f, w, r, h]) => setData({
    favoris: f.data,
    watchlist: w.data,
    notes: r.data,
    historique: h.data
  })).catch(err => console.log(err))

  useEffect(() => { chargerDonnees() }, [])

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1>Mon Profil</h1>
      </div>
      <div className="tabs">
        {TABS.map(t => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {tab === 'Favoris' && (
        <div className="film-grid">
          {data.favoris.length === 0
            ? <p className="empty">Aucun favori pour l'instant.</p>
            : data.favoris.map(film => <FilmCard key={film.id} film={film} onFavoriteToggle={chargerDonnees} />)
          }
        </div>
      )}

      {tab === 'Watchlist' && (
        <div>
          {data.watchlist.length === 0
            ? <p className="empty">Votre watchlist est vide.</p>
            : data.watchlist.map(item => (
              <div key={item.id} className="list-item">
                <span className="list-item-title">{item.Film?.title}</span>
                <select value={item.status} onChange={async e => {
                  await api.put(`/me/watchlist/${item.filmId}`, { status: e.target.value })
                  chargerDonnees()
                }}>
                  {Object.entries(statutLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <button className="remove" onClick={async () => {
                  await api.delete(`/me/watchlist/${item.filmId}`)
                  chargerDonnees()
                }}>×</button>
              </div>
            ))
          }
        </div>
      )}

      {tab === 'Notes' && (
        <div>
          {data.notes.length === 0
            ? <p className="empty">Aucune note enregistrée.</p>
            : data.notes.map(r => (
              <div key={r.id} className="list-item" style={{ flexWrap: 'wrap' }}>
                <span className="list-item-title">{r.Film?.title}</span>
                <span className="score-badge">{r.score} / 10</span>
                {r.comment && <span className="item-comment" style={{ width: '100%' }}>{r.comment}</span>}
                <button className="remove" onClick={async () => {
                  await api.delete(`/me/ratings/${r.filmId}`)
                  chargerDonnees()
                }}>×</button>
              </div>
            ))
          }
        </div>
      )}

      {tab === 'Historique' && (
        <div>
          {data.historique.length === 0
            ? <p className="empty">Aucun film consulté récemment.</p>
            : data.historique.map(h => (
              <div key={h.id} className="list-item">
                <span className="list-item-title">{h.Film?.title}</span>
                <span className="item-date">
                  {new Date(h.viewedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
            ))
          }
        </div>
      )}
    </div>
  )
}
