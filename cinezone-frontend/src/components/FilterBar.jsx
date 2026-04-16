import { useEffect, useState } from 'react'
import api from '../services/api'

export default function FilterBar({ filters, onChange }) {
  const [categories, setCategories] = useState([])

  useEffect(() => {
    api.get('/films/categories').then(res => setCategories(res.data))
  }, [])

  return (
    <div className="filter-bar">
      <input
        type="text"
        placeholder="Rechercher un film..."
        value={filters.search || ''}
        onChange={e => onChange({ ...filters, search: e.target.value, page: 1 })}
      />
      <select
        value={filters.category || ''}
        onChange={e => onChange({ ...filters, category: e.target.value, page: 1 })}
      >
        <option value="">Toutes catégories</option>
        {categories.map(c => <option key={c} value={c}>{c}</option>)}
      </select>
      <input
        type="number"
        placeholder="Note min (0-10)"
        min="0" max="10" step="0.5"
        value={filters.minRating || ''}
        onChange={e => onChange({ ...filters, minRating: e.target.value, page: 1 })}
      />
      <select
        value={filters.sort || 'rating_desc'}
        onChange={e => onChange({ ...filters, sort: e.target.value, page: 1 })}
      >
        <option value="rating_desc">Mieux notés</option>
        <option value="rating_asc">Moins notés</option>
        <option value="year_desc">Plus récents</option>
        <option value="title_asc">Titre A–Z</option>
      </select>
    </div>
  )
}
