import CatalogFilter, { CatalogSearch } from '../components/CatalogFilter.jsx'
import { useRef, useState } from 'react'
import NewsCard from '../components/NewsCard.jsx'
import Pagination from '../components/Pagination.jsx'
import CollectionStatus from '../components/CollectionStatus.jsx'
import PhilosopherDialog from '../components/PhilosopherDialog.jsx'
import { getPhilosophers, getSchools, normalize } from '../services/content.js'
import useCollection from '../services/useCollection.js'

function categories(items, field) {
  return [...new Set(items.map(person => person[field]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

export default function PhilosophersPage({ gif }) {
  const { items, error, retry } = useCollection(getPhilosophers)
  const schools = useCollection(getSchools)
  const results_ref = useRef(null)
  const [page, set_page] = useState(1)
  const [selected, set_selected] = useState(null)
  const [query, set_query] = useState('')
  const [school, set_school] = useState(() => new URLSearchParams(window.location.search).get('corrente') || '')
  const [period, set_period] = useState('')
  const school_options = schools.items ?? [...new Map((items ?? [])
    .filter(person => person.schoolId != null && person.school)
    .map(person => [person.schoolId, { id: person.schoolId, title: person.school }])).values()]
  const school_names = new Map(school_options.map(option => [option.id, option.title]))
  const periods = categories(items ?? [], 'period')
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean)
  const people = (items ?? []).map(person => {
    const title = school_names.get(person.schoolId)
    return title && title !== person.school ? { ...person, school: title, category: title } : person
  }).filter(person => {
    const text = normalize(`${person.title} ${person.school} ${person.period}`)
    return (!school || String(person.schoolId) === school) && (!period || person.period === period) && terms.every(term => text.includes(term))
  }).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'))

  const page_size = 6
  const page_count = Math.ceil(people.length / page_size)
  const current_page = Math.min(page, Math.max(1, page_count))
  const visible_people = people.slice((current_page - 1) * page_size, current_page * page_size)

  function change_page(next) {
    set_page(next)
    results_ref.current.focus({ preventScroll: true })
    results_ref.current.scrollIntoView({ block: 'start' })
  }

  return (
    <main className="container editorial-page philosophers-page thinkers-page catalog-page">
      <div className="thinkers-heading">
        <h1 className="sr-only">Filósofos</h1>
        <div className="catalog-controls catalog-toolbar">
          <CatalogSearch label="Buscar filósofos" placeholder="Buscar filósofo" value={query} onChange={event => {
            set_query(event.target.value)
            set_page(1)
          }} />
          <CatalogFilter label="Corrente filosófica" selected={school}
            options={[{ value: '', label: 'Todas as correntes' }, ...school_options.map(option => ({ value: String(option.id), label: option.title }))]}
            onChange={value => {
              set_school(value)
              set_page(1)
            }} />
          <CatalogFilter label="Período histórico" icon="clock" selected={period}
            options={[{ value: '', label: 'Todos os períodos' }, ...periods.map(value => ({ value, label: value }))]}
            onChange={value => {
              set_period(value)
              set_page(1)
            }} />
        </div>
      </div>
      <CollectionStatus items={items} error={error} onRetry={retry} name="filósofos" gif={gif} modal />
      {schools.error && !error && <CollectionStatus items={schools.items} error onRetry={schools.retry} name="correntes filosóficas" />}
      {items?.length > 0 && people.length === 0 && <p className="catalog-status" role="status">Nenhum filósofo encontrado.</p>}
      {visible_people.length > 0 && (
        <section className="philosopher-results" ref={results_ref} tabIndex={-1} aria-label="Resultados de filósofos">
          <div className="news-grid">
            {visible_people.map(person => (
              <NewsCard key={person.id} article={person} onOpen={() => set_selected(person)} />
            ))}
          </div>
          <Pagination page={current_page} count={page_count} onChange={change_page} label="Paginação de filósofos" />
        </section>
      )}
      {selected && <PhilosopherDialog key={selected.id} person={selected} onClose={() => set_selected(null)} />}
    </main>
  )
}
