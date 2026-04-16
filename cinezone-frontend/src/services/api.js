import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

// ajout du token si dispo
api.interceptors.request.use(config => {
  const tok = localStorage.getItem('token')
  if (tok) config.headers.Authorization = `Bearer ${tok}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api
