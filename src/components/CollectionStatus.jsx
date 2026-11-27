export default function CollectionStatus({ items, error, onRetry: on_retry, name }) {
  if (error) {
    return (
      <div className="catalog-status" role="alert">
        <p>Não foi possível carregar {name}.</p>
        <button className="text-link" type="button" onClick={on_retry}>Tentar novamente</button>
      </div>
    )
  }
  if (items === null) return <p className="catalog-status" role="status">Carregando {name}…</p>
  if (items.length === 0) return <p className="catalog-status">Ainda não há {name} por aqui.</p>
  return null
}
