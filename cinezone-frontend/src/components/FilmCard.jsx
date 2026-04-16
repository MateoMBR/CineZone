import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import HeartIcon from './HeartIcon'

const imgPlaceholder = 'https://via.placeholder.com/300x450/1a1a1a/444?text=no+poster'

export default function FilmCard({ film, favori = false }) {
  const { user } = useAuth()
  const [isFav, setIsFav] = useState(favori)

  // sync quand le parent charge les favoris en async
  useEffect(() => { setIsFav(favori) }, [favori])

  const toggleFavori = async (e) => {
    e.preventDefault()
    if (!user) return
    try {
      if (isFav) {
        await api.delete(`/me/favorites/${film.id}`)
        setIsFav(false)
      } else {
        await api.post(`/me/favorites/${film.id}`)
        setIsFav(true)
      }
    } catch (err) {
      console.log(err)
    }
  }

  return (
    <Link to={`/films/${film.id}`} className="film-card">
      <img src={film.posterUrl || imgPlaceholder} alt={film.title} loading="lazy" />

      <div className="film-card-always">
        <h3>{film.title}</h3>
        <div className="film-year">{film.year}</div>
      </div>

      <div className="film-card-overlay">
        <h3>{film.title}</h3>
        <div className="film-meta-overlay">
          {film.rating && (
            <span className="film-rating-badge">{film.rating.toFixed(1)}</span>
          )}
          {film.category && film.category !== 'Inconnu' && (
            <span className="film-category-badge">{film.category}</span>
          )}
          <span className="film-year-badge">{film.year}</span>
        </div>
      </div>

      {user && (
        <button
          className={`btn-favorite${isFav ? ' active' : ''}`}
          onClick={toggleFavori}
          title={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        >
          <HeartIcon size={14} filled={isFav} />
        </button>
      )}
    </Link>
  )
}
