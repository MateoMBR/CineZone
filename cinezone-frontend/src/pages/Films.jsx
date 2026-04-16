import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../services/api'
import FilmCard from '../components/FilmCard'
import FilterBar from '../components/FilterBar'
import Pagination from '../components/Pagination'
import { useFavoris } from '../hooks/useFavoris'

export default function Films() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [films, setFilms] = useState([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const favIds = useFavoris()

  const filtres = {
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minRating: searchParams.get('minRating') || '',
    sort: searchParams.get('sort') || 'rating_desc',
    page: parseInt(searchParams.get('page') || '1')
  }

  const setFiltres = (f) => {
    const params = {}
    Object.entries(f).forEach(([k, v]) => { if (v) params[k] = String(v) })
    setSearchParams(params)
  }

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    Object.entries(filtres).forEach(([k, v]) => { if (v) params.set(k, v) })
    api.get(`/films?${params}`).then(res => {
      setFilms(res.data.films)
      setTotal(res.data.total)
      setTotalPages(res.data.totalPages)
    }).catch(err => console.log(err))
    .finally(() => setLoading(false))
  }, [searchParams.toString()])

  return (
    <div className="films-page">
      <div className="films-page-header">
        <h1>
          Catalogue
          {total > 0 && <span className="films-count">— {total} films</span>}
        </h1>
      </div>
      <FilterBar filters={filtres} onChange={setFiltres} />
      {loading ? (
        <div className="film-grid">
          {Array(16).fill(0).map((_, i) => <div key={i} className="film-card-skeleton" />)}
        </div>
      ) : films.length === 0 ? (
        <p className="empty">Aucun film ne correspond à votre recherche.</p>
      ) : (
        <div className="film-grid">
          {films.map(film => <FilmCard key={film.id} film={film} favori={favIds.has(film.id)} />)}
        </div>
      )}
      <Pagination
        page={filtres.page}
        totalPages={totalPages}
        onPageChange={p => setFiltres({ ...filtres, page: p })}
      />
    </div>
  )
}
