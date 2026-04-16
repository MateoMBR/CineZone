import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import HeartIcon from '../components/HeartIcon'

const noImg = 'https://via.placeholder.com/300x450/222/555?text=pas+de+poster'

export default function FilmDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [film, setFilm] = useState(null)
  const [isFav, setIsFav] = useState(false)
  const [inWatchlist, setInWatchlist] = useState(false)
  const [watchStatus, setWatchStatus] = useState('a_voir')
  const [score, setScore] = useState(5)
  const [comment, setComment] = useState('')
  const [msg, setMsg] = useState('')
  const [errNote, setErrNote] = useState('')

  useEffect(() => {
    api.get(`/films/${id}`).then(res => setFilm(res.data)).catch(err => console.log(err))
    window.scrollTo(0, 0)

    if (user) {
      api.get('/me/favorites').then(res => {
        setIsFav(res.data.some(f => f.id === parseInt(id)))
      }).catch(err => console.log(err))

      api.get('/me/watchlist').then(res => {
        const item = res.data.find(w => w.filmId === parseInt(id))
        if (item) { setInWatchlist(true); setWatchStatus(item.status) }
      }).catch(err => console.log(err))

      api.get('/me/ratings').then(res => {
        const existing = res.data.find(r => r.filmId === parseInt(id))
        if (existing) { setScore(existing.score); setComment(existing.comment || '') }
      }).catch(err => console.log(err))
    }
  }, [id, user])

  const toggleFavori = async () => {
    if (!user) return navigate('/login')
    try {
      if (isFav) {
        await api.delete(`/me/favorites/${id}`)
        setIsFav(false)
      } else {
        await api.post(`/me/favorites/${id}`)
        setIsFav(true)
      }
    } catch (err) {
      console.log(err)
    }
  }

  const toggleWatchlist = async () => {
    if (!user) return navigate('/login')
    try {
      if (inWatchlist) {
        await api.delete(`/me/watchlist/${id}`)
        setInWatchlist(false)
      } else {
        await api.post(`/me/watchlist/${id}`)
        setInWatchlist(true)
        setWatchStatus('a_voir')
      }
    } catch (err) {
      console.log(err)
    }
  }

  const updateStatutWatch = async (status) => {
    try {
      await api.put(`/me/watchlist/${id}`, { status })
      setWatchStatus(status)
    } catch (err) {
      console.log(err)
    }
  }

  const noterFilm = async (e) => {
    e.preventDefault()
    setMsg('')
    setErrNote('')
    try {
      await api.post(`/me/ratings/${id}`, { score, comment })
      setMsg('Note enregistrée')
      setTimeout(() => setMsg(''), 3000)
    } catch (err) {
      console.log(err)
      setErrNote(err.response?.data?.message || "Erreur lors de l'enregistrement")
    }
  }

  const statutLabels = { a_voir: 'À voir', vu: 'Vu', abandonne: 'Abandonné' }

  if (!film) return <div className="loading">Chargement...</div>

  return (
    <div className="film-detail">
      <div className="film-detail-hero">
        <div className="film-detail-poster">
          <img src={film.posterUrl || noImg} alt={film.title} />
        </div>
        <div className="film-detail-info">
          <div className="film-detail-tags">
            {film.category && film.category !== 'Inconnu' && <span className="film-tag">{film.category}</span>}
            {film.year && <span className="film-tag">{film.year}</span>}
            {film.rating && <span className="film-tag accent">{film.rating.toFixed(1)} / 10</span>}
          </div>
          <h1>{film.title}</h1>
          {film.description && (
            <p className="film-description">{film.description}</p>
          )}

          {user && (
            <div className="film-actions" style={{ marginTop: '2rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <button
                onClick={toggleFavori}
                className={isFav ? 'btn-action active' : 'btn-action'}
                style={{
                  background: isFav ? 'var(--accent)' : 'transparent',
                  border: `1px solid ${isFav ? 'var(--accent)' : 'var(--border)'}`,
                  color: isFav ? 'white' : 'var(--text2)',
                  padding: '0.6rem 1.2rem',
                  borderRadius: 'var(--radius)',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  transition: 'all 0.2s',
                  display: 'flex', alignItems: 'center', gap: '0.5rem'
                }}
              >
                <HeartIcon filled={isFav} size={16} />
                {isFav ? 'Dans les favoris' : 'Ajouter aux favoris'}
              </button>

              <button
                onClick={toggleWatchlist}
                style={{
                  background: inWatchlist ? 'var(--bg3)' : 'transparent',
                  border: `1px solid ${inWatchlist ? 'var(--text3)' : 'var(--border)'}`,
                  color: inWatchlist ? 'var(--text)' : 'var(--text2)',
                  padding: '0.6rem 1.2rem',
                  borderRadius: 'var(--radius)',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  transition: 'all 0.2s',
                  display: 'flex', alignItems: 'center', gap: '0.5rem'
                }}
              >
                <span>{inWatchlist ? '✓' : '+'}</span>
                {inWatchlist ? 'Dans la watchlist' : 'Watchlist'}
              </button>

              {inWatchlist && (
                <select
                  value={watchStatus}
                  onChange={e => updateStatutWatch(e.target.value)}
                  style={{
                    background: 'var(--bg3)', border: '1px solid var(--border)',
                    color: 'var(--text)', padding: '0.6rem 1rem',
                    borderRadius: 'var(--radius)', fontSize: '0.875rem',
                    cursor: 'pointer', outline: 'none'
                  }}
                >
                  {Object.entries(statutLabels).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              )}
            </div>
          )}
        </div>
      </div>

      {user && (
        <form className="rating-form" onSubmit={noterFilm} aria-label="Formulaire de notation">
          <h3>Ma note</h3>
          <div className="rating-row">
            <span className="rating-score" aria-live="polite" aria-atomic="true">{score}</span>
            <label htmlFor="note-range" className="sr-only">Note de {score} sur 10</label>
            <input
              id="note-range"
              type="range" min="1" max="10" step="1"
              value={score}
              onChange={e => setScore(parseInt(e.target.value))}
              aria-label={`Note : ${score} sur 10`}
            />
            <span aria-hidden="true" style={{ color: 'var(--text2)', fontSize: '0.875rem' }}>/ 10</span>
          </div>
          <label htmlFor="note-comment" className="sr-only">Commentaire</label>
          <textarea
            id="note-comment"
            placeholder="Commentaire optionnel..."
            value={comment}
            onChange={e => setComment(e.target.value)}
            aria-label="Commentaire optionnel"
          />
          {errNote && <p style={{ color: '#f87171', fontSize: '0.8rem' }}>{errNote}</p>}
          {msg && <p style={{ color: '#4ade80', fontSize: '0.8rem' }}>{msg}</p>}
          <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start' }}>
            Enregistrer la note
          </button>
        </form>
      )}

      {!user && (
        <p style={{ color: 'var(--text2)', marginTop: '2rem', fontSize: '0.875rem' }}>
          <a href="/login" style={{ color: 'var(--accent)' }}>Connectez-vous</a> pour noter ce film et gérer vos listes.
        </p>
      )}
    </div>
  )
}
