import { useEffect, useState } from 'react'

const API = 'https://rickandmortyapi.com/api/character'

export default function App() {
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [data, setData] = useState([])
  const [phase, setPhase] = useState('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    const ctrl = new AbortController()
    setPhase('loading')
    const params = new URLSearchParams()
    if (q.trim()) params.set('name', q.trim())
    if (status) params.set('status', status)
    fetch(`${API}?${params}`, { signal: ctrl.signal })
      .then(async (r) => {
        if (r.status === 404) return { results: [] }
        if (!r.ok) throw new Error('HTTP ' + r.status)
        return r.json()
      })
      .then((json) => {
        setData(json.results || [])
        setPhase('success')
      })
      .catch((e) => {
        if (e.name === 'AbortError') return
        setError(e.message || 'Error de red')
        setPhase('error')
      })
    return () => ctrl.abort()
  }, [q, status])

  return (
    <main className="wrap">
      <header>
        <p className="eyebrow">API demo</p>
        <h1>Rick Explorer</h1>
        <p>Busca personajes y filtra por estado. Ideal para mostrar consumo de APIs en frontend.</p>
      </header>

      <div className="controls">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre..." />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todos</option>
          <option value="alive">Alive</option>
          <option value="dead">Dead</option>
          <option value="unknown">Unknown</option>
        </select>
      </div>

      {phase === 'loading' && <p className="state">Cargando personajes…</p>}
      {phase === 'error' && <p className="state err">No se pudo cargar: {error}</p>}
      {phase === 'success' && data.length === 0 && <p className="state">Sin resultados.</p>}

      {phase === 'success' && (
        <div className="grid">
          {data.map((c) => (
            <article key={c.id} className="card">
              <img src={c.image} alt={c.name} loading="lazy" />
              <div>
                <h2>{c.name}</h2>
                <p><span className={'dot ' + c.status.toLowerCase()} /> {c.status} · {c.species}</p>
                <small>{c.location?.name}</small>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}