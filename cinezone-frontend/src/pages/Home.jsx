import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DOMPurify from 'dompurify'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import FilmCard from '../components/FilmCard'
import { useFavoris } from '../hooks/useFavoris'

export default function Home() {
  const { user } = useAuth()
  const [recos, setRecos] = useState([])
  const [topFilms, setTopFilms] = useState([])
  const [recentFilms, setRecentFilms] = useState([])
  const favIds = useFavoris()

  useEffect(() => {
    api.get('/films?limit=8&sort=rating_desc').then(res => setTopFilms(res.data.films)).catch(err => console.log(err))
    api.get('/films?limit=8&sort=year_desc').then(res => setRecentFilms(res.data.films)).catch(err => console.log(err))
  }, [])

  useEffect(() => {
    if (user) {
      api.post('/ia/recommandations').then(res => setRecos(res.data)).catch(err => console.log(err))
    }
  }, [user])

  return (
    <div>
      <section className="hero">
        <div className="hero-eyebrow">Votre univers cinéma</div>
        <h1>
          Découvrez, notez<br />
          et explorez le <em>cinéma</em>
        </h1>
        <p className="hero-sub">
          Des milliers de films, des recommandations adaptées à vos goûts,
          et un assistant pour trouver exactement ce que vous cherchez.
        </p>
        <div className="hero-actions">
          <Link to="/films" className="btn-primary">Explorer le catalogue</Link>
          {!user && <Link to="/register" className="btn-secondary">Créer un compte</Link>}
        </div>
      </section>

      {user && recos.length > 0 && (
        <section className="section">
          <div className="section-header">
            <h2>Sélection pour vous</h2>
            <Link to="/films">Voir tout</Link>
          </div>
          <div className="rec-grid">
            {recos.map(({ film, reason }) => film && (
              <div key={film.id} className="rec-card">
                <FilmCard film={film} favori={favIds.has(film.id)} />
                <p className="rec-reason" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(reason) }} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-header">
          <h2>Les mieux notés</h2>
          <Link to="/films?sort=rating_desc">Voir tout</Link>
        </div>
        <div className="film-grid">
          {topFilms.length === 0
            ? Array(8).fill(0).map((_, i) => <div key={i} className="film-card-skeleton" />)
            : topFilms.map(film => <FilmCard key={film.id} film={film} favori={favIds.has(film.id)} />)
          }
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2>Sorties récentes</h2>
          <Link to="/films?sort=year_desc">Voir tout</Link>
        </div>
        <div className="film-grid">
          {recentFilms.length === 0
            ? Array(8).fill(0).map((_, i) => <div key={i} className="film-card-skeleton" />)
            : recentFilms.map(film => <FilmCard key={film.id} film={film} favori={favIds.has(film.id)} />)
          }
        </div>
      </section>
    </div>
  )
}
