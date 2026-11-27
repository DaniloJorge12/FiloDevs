import ActionIcon from '../components/ActionIcon.jsx'
import CollectionStatus from '../components/CollectionStatus.jsx'
import SiteLink from '../components/SiteLink.jsx'
import { getPhilosophers } from '../services/content.js'
import useCollection from '../services/useCollection.js'

export default function PhilosophersPage({ onOpen: on_open }) {
  const { items, error, retry } = useCollection(getPhilosophers)

  return (
    <main className="container editorial-page philosophers-page">
      <SiteLink className="text-link back-link" to="/explorar"><ActionIcon name="left" /> Voltar a Explorar</SiteLink>
      <h1>Quem fez essas perguntas antes de nós?</h1>
      <p className="editorial-intro">Conheça os filósofos e as ideias que atravessam o tempo.</p>
      <CollectionStatus items={items} error={error} onRetry={retry} name="filósofos" />
      {items?.length > 0 && (
        <div className="catalog-grid">
          {items.map(person => (
            <article key={person.id} className="editorial-card philosopher-card">
              {person.image && <img src={person.image} alt="" width="88" height="88" />}
              <p className="eyebrow">{person.category}</p>
              <h2>{person.title}</h2>
              {person.description && <p className="catalog-description">{person.description}</p>}
              {person.body.length > 0 && <button className="text-link" type="button" onClick={() => on_open(person)}>Conhecer <ActionIcon /></button>}
            </article>
          ))}
        </div>
      )}
    </main>
  )
}
