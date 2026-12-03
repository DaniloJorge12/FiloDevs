import CatalogFilter, { CatalogSearch } from '../components/CatalogFilter.jsx'
import { useEffect, useState } from 'react'
import BookSpine from '../components/BookSpine.jsx'
import BookDialog from '../components/BookDialog.jsx'
import './library.css'
import LoadingIndicator from '../components/LoadingIndicator.jsx'
import CollectionStatus from '../components/CollectionStatus.jsx'
import { getPhilosophers, getWorks, normalize } from '../services/content.js'
import useCollection from '../services/useCollection.js'
import { coverColor } from '../services/bookColors.js'

function Shelf({ books, colors, onOpen }) {
  const interval = Math.min(45, 900 / Math.max(1, books.length - 1))
  return (
    <ul className="library-shelf">
      {books.map((work, index) => (
        <li key={work.id} style={{ '--shelf-delay': `${220 + index * interval}ms` }}>
          <BookSpine key={work.image} book={work} index={index} rgb={colors.get(work.image)} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  )
}

export default function LibraryPage({ ready }) {
  const { items: works, error, retry } = useCollection(getWorks)
  const { items: people } = useCollection(getPhilosophers)
  const [prepared, set_prepared] = useState(null)

  useEffect(() => {
    if (!works) return
    let active = true
    const urls = [...new Set(works.map(work => work.image))]
    Promise.all(urls.map(async url => [url, await coverColor(url)])).then(entries => {
      if (active) set_prepared({ works, colors: new Map(entries) })
    })
    return () => { active = false }
  }, [works])

  const loading = !ready || (!error && (works === null || prepared?.works !== works))
  const [selection, set_selection] = useState(null)
  const [query, set_query] = useState('')
  const [kind, set_kind] = useState('')
  const authors = new Map((people ?? []).map(person => [person.id, person.title]))
  const kinds = [...new Set((works ?? []).map(work => work.kind))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean)
  const shelves = new Map()

  for (const work of works ?? []) {
    const author = work.author || authors.get(work.authorId) || ''
    const text = normalize(`${work.title} ${author} ${work.kind}`)
    if ((kind && work.kind !== kind) || !terms.every(term => text.includes(term))) continue
    if (!shelves.has(work.kind)) shelves.set(work.kind, [])
    shelves.get(work.kind).push({ ...work, author, category: author || work.kind })
  }

  return (
    <main className="container editorial-page library-page bookshelf-page catalog-page">
      <h1 className="sr-only">Biblioteca</h1>
      <div className="catalog-controls catalog-toolbar">
        <CatalogSearch label="Buscar obras" placeholder="Buscar por título ou autor" value={query} onChange={event => set_query(event.target.value)} />
        <CatalogFilter label="Tipo de obra" icon="book" selected={kind}
          options={[{ value: '', label: 'Todos os tipos' }, ...kinds.map(value => ({ value, label: value }))]}
          onChange={set_kind} />
      </div>
      {loading ? (
        <div className="library-loading">
          <LoadingIndicator gif={`${import.meta.env.BASE_URL}logo-loading.gif`} label="Carregando obras" hideLabel />
        </div>
      ) : <CollectionStatus items={works} error={error} onRetry={retry} name="obras" modal />}
      {!loading && works?.length > 0 && shelves.size === 0 && <p className="catalog-status" role="status">Nenhuma obra encontrada.</p>}
      {!loading && kinds.filter(value => shelves.has(value)).map(value => (
        <section className="bookcase" key={value}>
          <h2>{value}</h2>
          <Shelf books={shelves.get(value)} colors={prepared.colors} onOpen={set_selection} />
        </section>
      ))}
      {selection && <BookDialog {...selection} onClose={() => set_selection(null)} />}
    </main>
  )
}
