import { useEffect, useState } from 'react'
import LoadingIndicator from './LoadingIndicator.jsx'

export function CollectionError({ name, onRetry }) {
  const [loaded, set_loaded] = useState(false)
  const [finished, set_finished] = useState(false)
  const [attempt, set_attempt] = useState(0)

  useEffect(() => {
    if (!loaded) return
    // Reveal the message after the first forward pass of the looping GIF.
    const timer = window.setTimeout(() => set_finished(true), 3000)
    return () => window.clearTimeout(timer)
  }, [loaded, attempt])

  function retry() {
    set_loaded(false)
    set_finished(false)
    set_attempt(value => value + 1)
    onRetry?.()
  }

  return (
    <div className="loading-failure" data-finished={finished ? '' : undefined}>
      <div className="loading-failure-content">
        <img key={attempt} src={`${import.meta.env.BASE_URL}loading-falhou-loop.gif?attempt=${attempt}`}
          alt="" onLoad={() => set_loaded(true)} onError={() => set_finished(true)} />
        <div className="loading-failure-message" inert={!finished} aria-hidden={!finished}>
          {finished && <p role="alert">Não foi possível carregar {name}. Verifique sua conexão e tente novamente.</p>}
          <button className="text-link" type="button" onClick={retry}>Tentar novamente</button>
        </div>
      </div>
    </div>
  )
}

export default function CollectionStatus({ items, error, onRetry: on_retry, name, gif, modal = false }) {
  if (error) return <CollectionError name={name} onRetry={on_retry} modal={modal} />
  if (items === null) return <LoadingIndicator gif={gif} label={`Carregando ${name}…`} />
  if (items.length === 0) return <p className="catalog-status">Ainda não há {name} por aqui.</p>
  return null
}
