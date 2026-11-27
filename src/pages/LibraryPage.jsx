import { useState } from 'react'
import CatalogImage from '../components/CatalogImage.jsx'
import { newsPath } from '../services/navigation.js'
import ActionIcon from '../components/ActionIcon.jsx'
import SiteLink from '../components/SiteLink.jsx'
import CollectionStatus from '../components/CollectionStatus.jsx'
import { getPhilosophers, getWorks, normalize } from '../services/content.js'
import useCollection from '../services/useCollection.js'

export default function LibraryPage({ subjects, subjectId: subject_id, articles, onOpen: on_open }) {
  if (!subjects && subject_id) {
    return (
      <main className="container editorial-page">
        <p role="status">Não foi possível carregar a biblioteca.</p>
      </main>
    )
  }

  const subject = subjects?.find((item) => item.id === subject_id)
  const related = articles.find((article) => article.id === subject?.related)

  if (subject_id && !subject) {
    return (
      <main className="container editorial-page">
        <SiteLink className="text-link back-link" to="/biblioteca">
          <ActionIcon name="left" /> Voltar à Biblioteca
        </SiteLink>
        <h1>Área indisponível</h1>
      </main>
    )
  }

  if (subject) {
    return (
      <main className="container editorial-page subject-page" key={subject.id}>
        <SiteLink className="text-link back-link" to="/biblioteca">
          <ActionIcon name="left" /> Voltar à Biblioteca
        </SiteLink>
        <p className="eyebrow">Biblioteca / {subject.name}</p>
        <h1>{subject.title}</h1>
        <p className="editorial-intro">{subject.subtitle}</p>
        <div className="subject-introduction">
          <p>{subject.introduction}</p>
          {subject.image && <img src={subject.image} alt="" />}
        </div>
        <section className="subject-concepts" aria-label="Conceitos">
          {subject.concepts.map(([title, text]) => (
            <article className="editorial-card" key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </article>
          ))}
        </section>
        <section className="subject-situation">
          <h2>Na prática</h2>
          <p>{subject.situation}</p>
          <p className="subject-question">{subject.question}</p>
        </section>
        {related && (
          <SiteLink className="button button-light related-link" to={newsPath(related)}>
            Ler matéria relacionada <ActionIcon />
          </SiteLink>
        )}
      </main>
    )
  }

  return <Bookshelves onOpen={on_open} />
}

function Bookshelves({ onOpen: on_open }) {
  const { items: works, error, retry } = useCollection(getWorks)
  const { items: people } = useCollection(getPhilosophers)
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
    <main className="container editorial-page library-page bookshelf-page">
      <SiteLink className="text-link back-link" to="/explorar"><ActionIcon name="left" /> Explorar</SiteLink>
      <h1>Biblioteca</h1>
      <div className="catalog-controls">
        <input type="search" aria-label="Buscar obras" placeholder="Buscar por título ou autor" value={query} onChange={event => set_query(event.target.value)} />
        <select aria-label="Tipo de obra" value={kind} onChange={event => set_kind(event.target.value)}>
          <option value="">Todos os tipos</option>
          {kinds.map(value => <option key={value}>{value}</option>)}
        </select>
      </div>
      <CollectionStatus items={works} error={error} onRetry={retry} name="obras" />
      {works?.length > 0 && shelves.size === 0 && <p className="catalog-status" role="status">Nenhuma obra encontrada.</p>}
      {kinds.filter(value => shelves.has(value)).map(value => (
        <section className="bookcase" key={value}>
          <h2>{value}</h2>
          <ul className="bookshelf">
            {shelves.get(value).map(work => (
              <li key={work.id}>
                <button className="shelf-book" type="button" onClick={() => on_open(work)}>
                  <CatalogImage item={work} type="book" />
                  <strong>{work.title}</strong>
                  {work.author && <small>{work.author}</small>}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
