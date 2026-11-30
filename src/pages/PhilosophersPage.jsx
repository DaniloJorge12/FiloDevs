import { useState } from 'react'
import ActionIcon from '../components/ActionIcon.jsx'
import CatalogImage from '../components/CatalogImage.jsx'
import CollectionStatus from '../components/CollectionStatus.jsx'
import PhilosopherDialog from '../components/PhilosopherDialog.jsx'
import SiteLink from '../components/SiteLink.jsx'
import { getPhilosophers, getSchools, normalize } from '../services/content.js'
import useCollection from '../services/useCollection.js'

function categories(items, field) {
  return [...new Set(items.map(person => person[field]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

export default function PhilosophersPage({ gif }) {
  const { items, error, retry } = useCollection(getPhilosophers)
  const schools = useCollection(getSchools)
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

  const featured = !terms.length && !school && !period
    ? people.find(person => normalize(person.title) === 'rene descartes')
      ?? people.find(person => person.image && person.description)
      ?? people[0]
    : null

  return (
    <main className="container editorial-page philosophers-page thinkers-page">
      <div className="thinkers-heading">
        <SiteLink className="text-link back-link" to="/explorar"><ActionIcon name="left" /> Explorar</SiteLink>
        <h1>Filósofos</h1>
        <p className="thinkers-intro">Explore pensadores por corrente, período e ideias.</p>
        <div className="catalog-controls">
          <input type="search" aria-label="Buscar filósofos" placeholder="Buscar filósofo" value={query} onChange={event => {
              set_query(event.target.value)
            }} />
          <select aria-label="Corrente filosófica" value={school} onChange={event => {
              set_school(event.target.value)
            }}>
            <option value="">Todas as correntes</option>
            {school_options.map(option => <option key={option.id} value={option.id}>{option.title}</option>)}
          </select>
          <select aria-label="Período histórico" value={period} onChange={event => {
              set_period(event.target.value)
            }}>
            <option value="">Todos os períodos</option>
            {periods.map(value => <option key={value}>{value}</option>)}
          </select>
        </div>
      </div>
      {featured && (
        <section className="thinker-feature" aria-labelledby="thinker-feature-title">
          <CatalogImage item={featured} type="portrait" />
          <div className="thinker-feature-copy">
            <p className="eyebrow">Filósofo em destaque</p>
            <h2 id="thinker-feature-title">{featured.title}</h2>
            <p className="thinker-feature-details">{[featured.school || featured.period, featured.years].filter(Boolean).join(' · ')}</p>
            {featured.description && <p className="thinker-feature-description">{featured.description}</p>}
            <button type="button" className="thinker-feature-link" aria-haspopup="dialog" onClick={() => set_selected(featured)}>
              Ver perfil <ActionIcon />
            </button>
          </div>
        </section>
      )}
      <CollectionStatus items={items} error={error} onRetry={retry} name="filósofos" gif={gif} modal />
      {schools.error && <CollectionStatus items={schools.items} error onRetry={schools.retry} name="correntes filosóficas" modal={!error} />}
      {items?.length > 0 && people.length === 0 && <p className="catalog-status" role="status">Nenhum filósofo encontrado.</p>}
      <div className="thinker-grid">
        {people.map(person => (
          <button
            type="button"
            className="thinker-card"
            key={person.id}
            aria-haspopup="dialog"
            onClick={() => set_selected(person)}
          >
            <CatalogImage item={person} type="portrait" />
            <span className="thinker-card-name">{person.title}</span>
            <ActionIcon />
          </button>
        ))}
      </div>
      {selected && <PhilosopherDialog key={selected.id} person={selected} onClose={() => set_selected(null)} />}
    </main>
  )
}
