const axios = require('axios')

const TMDB_BASE = 'https://api.themoviedb.org/3'
const TMDB_IMG = 'https://image.tmdb.org/t/p/w500'

// instance axios avec la clé api en param
const tmdbApi = () => axios.create({
  baseURL: TMDB_BASE,
  params: { api_key: process.env.TMDB_API_KEY, language: 'fr-FR' }
})

exports.getPopular = async (page = 1) => {
  const res = await tmdbApi().get('/movie/popular', { params: { page } })
  return res.data.results.map(formaterFilm)
}

exports.getFilmById = async (tmdbId) => {
  const res = await tmdbApi().get(`/movie/${tmdbId}`)
  return formaterFilm(res.data)
}

function formaterFilm(movie) {
  const genre = movie.genres?.[0]?.name || 'Inconnu'
  return {
    title: movie.title,
    description: movie.overview,
    category: genre,
    rating: movie.vote_average,
    year: movie.release_date ? parseInt(movie.release_date.slice(0, 4)) : null,
    posterUrl: movie.poster_path ? `${TMDB_IMG}${movie.poster_path}` : null,
    tmdbId: movie.id
  }
}
