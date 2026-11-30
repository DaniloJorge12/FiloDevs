import ActionIcon from './ActionIcon.jsx'

export default function Pagination({ page, count, onChange, label }) {
  if (count <= 1) return null
  const first = Math.max(1, Math.min(page - 2, count - 4))
  const numbers = Array.from({ length: Math.min(count, 5) }, (_, index) => first + index)

  return (
    <nav className="news-pagination" aria-label={label}>
      <button className="news-page-step" type="button" aria-label="Página anterior" disabled={page === 1} onClick={() => onChange(page - 1)}>
        <ActionIcon name="previous" />
      </button>
      {numbers.map(number => (
        <button key={number} type="button" aria-label={`Página ${number} de ${count}`}
          aria-current={page === number ? 'page' : undefined} onClick={() => onChange(number)}>
          {number}
        </button>
      ))}
      <button className="news-page-step" type="button" aria-label="Próxima página" disabled={page === count} onClick={() => onChange(page + 1)}>
        <ActionIcon name="next" />
      </button>
    </nav>
  )
}
