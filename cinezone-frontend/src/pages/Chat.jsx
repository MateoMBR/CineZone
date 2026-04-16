import { useRef, useState } from 'react'
import DOMPurify from 'dompurify'
import api from '../services/api'
import FilmCard from '../components/FilmCard'

const msgInit = [{
  role: 'assistant',
  content: "Bonjour ! Décrivez le film que vous recherchez et je vous ferai des suggestions.",
  films: []
}]

export default function Chat() {
  const [messages, setMessages] = useState(msgInit)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  const envoyerMessage = async (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const history = messages.map(m => ({ role: m.role, content: m.content }))
    setMessages(prev => [...prev, { role: 'user', content: input, films: [] }])
    setInput('')
    setLoading(true)

    try {
      const res = await api.post('/ia/chat', { message: input, history })
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: res.data.reply,
        films: res.data.films || []
      }])
    } catch (err) {
      console.log(err)
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Une erreur est survenue, veuillez réessayer.',
        films: []
      }])
    } finally {
      setLoading(false)
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    }
  }

  return (
    <div className="chat-page">
      <div className="chat-header">
        <h1>Assistant</h1>
        <p>Décrivez ce que vous voulez voir ce soir, je m'occupe du reste.</p>
      </div>

      <div className="chat-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`message message-${msg.role}`}>
            <div
              className="bubble"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(msg.content) }}
            />
            {msg.films?.length > 0 && (
              <div className="chat-films">
                {msg.films.map(film => <FilmCard key={film.id} film={film} />)}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="message message-assistant">
            <div className="bubble" style={{ color: 'var(--text2)' }}>Recherche en cours...</div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form className="chat-input-area" onSubmit={envoyerMessage}>
        <input
          type="text"
          placeholder="Ex : un thriller psychologique des années 90..."
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>Envoyer</button>
      </form>
    </div>
  )
}
