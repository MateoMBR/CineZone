import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const imgPlaceholder = 'https://via.placeholder.com/300x450/1a1a1a/444?text=no+poster'

export default function FilmCard({ film, onFavoriteToggle }) {
  const { user } = useAuth()

  const ajouterFavori = async (e) => {
    e.preventDefault()
    if (!user) return
    await api.post(`/me/favorites/${film.id}`).catch(err => console.log(err))
    onFavoriteToggle?.()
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
          {film.category && (
            <span className="film-category-badge">{film.category}</span>
          )}
          <span className="film-year-badge">{film.year}</span>
        </div>
      </div>

      {user && (
        <button className="btn-favorite" onClick={ajouterFavori} title="Ajouter aux favoris">
          ♥
        </button>
      )}
    </Link>
  )
}
