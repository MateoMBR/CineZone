const logger = require('../utils/logger')
const axios = require('axios')

// https://docs.mistral.ai/api/
const MISTRAL_URL = 'https://api.mistral.ai/v1/chat/completions'

// pricing mistral-small : ~0.2$/1M tokens input, ~0.6$/1M output (avril 2025)
const PRIX_INPUT = 0.2 / 1_000_000
const PRIX_OUTPUT = 0.6 / 1_000_000

const callMistral = async (messages, model = 'mistral-small-latest') => {
  const debut = Date.now()
  try {
    const res = await axios.post(
      MISTRAL_URL,
      { model, messages },
      { headers: { Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`, 'Content-Type': 'application/json' } }
    )
    const usage = res.data.usage
    const duree = Date.now() - debut
    const cout = (usage.prompt_tokens * PRIX_INPUT + usage.completion_tokens * PRIX_OUTPUT).toFixed(6)
    logger.info(`mistral [${model}] - tokens: ${usage.prompt_tokens}in/${usage.completion_tokens}out - coût: $${cout} - ${duree}ms`)
    return res.data.choices[0].message.content
  } catch (err) {
    const duree = Date.now() - debut
    logger.error(`mistral erreur après ${duree}ms : ${err.response?.status} ${err.message}`)
    throw err
  }
}

exports.getRecommendations = async ({ favorites, watchlist, ratings, availableFilms }) => {
  const prompt = `Tu es un expert en cinéma. Voici le profil d'un utilisateur :
- Films favoris : ${favorites.map(f => f.Film?.title).join(', ') || 'aucun'}
- Films vus et notés : ${ratings.map(r => `${r.Film?.title} (${r.score}/10)`).join(', ') || 'aucun'}
- Watchlist : ${watchlist.map(w => w.Film?.title).join(', ') || 'aucune'}

Parmi ces films disponibles : ${availableFilms.slice(0, 50).map(f => `[${f.id}] ${f.title} (${f.category}, ${f.rating}/10)`).join(', ')}

Recommande exactement 5 films différents de ceux déjà vus/favoris.
Retourne UNIQUEMENT un JSON valide sans markdown : [{"filmId": 12, "reason": "..."}]`

  const reponse = await callMistral([{ role: 'user', content: prompt }])
  const match = reponse.match(/\[[\s\S]*\]/)
  if (!match) return []
  try {
    return JSON.parse(match[0])
  } catch (err) {
    logger.info('erreur parsing reco mistral :', err)
    return []
  }
}

exports.chat = async (message, history = []) => {
  const systemPrompt = `Tu es l'assistant CinéZone, un expert en cinéma.
Quand l'utilisateur cherche des films, extrait les critères et retourne un JSON :
{"reply": "ta réponse textuelle", "filters": {"category": "Action", "minRating": 7, "search": "batman"}}
Si ce n'est pas une recherche de film : {"reply": "ta réponse", "filters": null}`

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history,
    { role: 'user', content: message }
  ]

  const reponse = await callMistral(messages)
  const match = reponse.match(/\{[\s\S]*\}/)
  if (match) {
    try { return JSON.parse(match[0]) } catch {}
  }
  return { reply: reponse, filters: null }
}
