import { useState } from 'react'
import ConnectionDialog from './ConnectionDialog.jsx'
import LoadingIndicator from './LoadingIndicator.jsx'

export function CollectionError({ name, onRetry, modal = true }) {
  const [open, set_open] = useState(true)
  const [closing, set_closing] = useState(false)

  return (
    <div className="catalog-status" role="alert">
      <p>Não foi possível carregar {name}.</p>
      <button className="text-link" type="button" onClick={onRetry}>Tentar novamente</button>
      {modal && open && (
        <ConnectionDialog
          name={name}
          closing={closing}
          onRetry={onRetry}
          onContinue={() => set_closing(true)}
          onClosed={() => set_open(false)}
        />
      )}
    </div>
  )
}

export default function CollectionStatus({ items, error, onRetry: on_retry, name, gif, modal = false }) {
  if (error) return <CollectionError name={name} onRetry={on_retry} modal={modal} />
  if (items === null) return gif
    ? <LoadingIndicator gif={gif} label={`Carregando ${name}…`} />
    : <p className="catalog-status" role="status">Carregando {name}…</p>
  if (items.length === 0) return <p className="catalog-status">Ainda não há {name} por aqui.</p>
  return null
}
