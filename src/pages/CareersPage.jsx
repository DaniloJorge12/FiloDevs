import { useState } from 'react'
import CollectionStatus from '../components/CollectionStatus.jsx'
import { getCareers, normalize } from '../services/content.js'
import useCollection from '../services/useCollection.js'
import './discover.css'

const filters = [
  ['', 'Todos'],
  ['carreira', 'Carreiras'],
  ['estagio', 'Estágios'],
]

function CareerCard({ item }) {
  const internship = item.type === 'estagio'

  return (
    <article className="editorial-card career-card" data-type={item.type}>
      <div>
        <p className="career-type">{internship ? 'Estágio' : item.type === 'carreira' ? 'Carreira' : 'Área de atuação'}</p>
        <h2>{item.title}</h2>
      </div>
      <p className="career-description">{item.description}</p>
      {(item.course || item.company) && (
        <dl>
          {item.course && <div><dt>Curso</dt><dd>{item.course}</dd></div>}
          {item.company && <div><dt>Empresa</dt><dd>{item.company}</dd></div>}
        </dl>
      )}
      {item.url && (
        <a className="text-link" href={item.url} target="_blank" rel="noopener noreferrer"
          aria-label={`Acessar link de ${item.title} (nova aba)`}>
          Acessar link <span aria-hidden="true">↗</span>
        </a>
      )}
    </article>
  )
}

export default function CareersPage({ gif }) {
  const { items, error, retry } = useCollection(getCareers)
  const [type, set_type] = useState('')
  const [query, set_query] = useState('')
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean)
  const results = items?.filter(item => {
    if (type && item.type !== type) return false
    const searchable = normalize([item.title, item.description, item.course, item.company].join(' '))
    return terms.every(term => searchable.includes(term))
  })

  return (
    <main className="container editorial-page catalog-page careers-page">
      <header className="discover-intro content-enter">
        <h1>Carreiras e Estágios</h1>
        <p className="editorial-intro">Onde a Filosofia pode te levar? Explore áreas de atuação e conheça exemplos de estágio.</p>
      </header>

      <CollectionStatus items={items} error={error} onRetry={retry} name="carreiras e estágios" gif={gif} />
      {items?.length > 0 && (
        <section aria-label="Catálogo de carreiras e estágios" className="content-enter">
          <div className="catalog-toolbar career-toolbar">
            <div className="news-source-filters" role="group" aria-label="Filtrar por tipo">
              {filters.map(([value, label]) => (
                <button key={value} type="button" className="news-filter-chip"
                  aria-pressed={type === value} onClick={() => set_type(value)}>{label}</button>
              ))}
            </div>
            <label className="news-search">
              <span className="sr-only">Pesquisar carreiras e estágios</span>
              <input type="search" value={query} placeholder="Pesquisar no catálogo…"
                onChange={event => set_query(event.target.value)} />
            </label>
          </div>

          <div className="news-list-heading" role="status">
            {results.length === 0 ? 'Nenhum resultado para essa busca.' :
              `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}`}
          </div>
          <div className="career-grid">
            {results.map(item => <CareerCard key={item.id} item={item} />)}
          </div>
        </section>
      )}
    </main>
  )
}
