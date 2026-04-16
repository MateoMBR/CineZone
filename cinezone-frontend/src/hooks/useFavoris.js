import { useEffect, useState } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export function useFavoris() {
  const { user } = useAuth()
  const [favIds, setFavIds] = useState(new Set())

  useEffect(() => {
    if (!user) { setFavIds(new Set()); return }
    api.get('/me/favorites')
      .then(res => setFavIds(new Set(res.data.map(f => f.id))))
      .catch(err => console.log(err))
  }, [user])

  return favIds
}
