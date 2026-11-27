import CatalogImage from '../components/CatalogImage.jsx'
import CollectionStatus from '../components/CollectionStatus.jsx'
import SiteLink from '../components/SiteLink.jsx'
import { getPhilosophers, getWorks } from '../services/content.js'
import useCollection from '../services/useCollection.js'
import book_image from '../assets/livro.webp'
import girls_image from '../assets/explorar-meninas.png'

const card_images = import.meta.glob('/{explorar-filosofos,explorar-obras}.png', {
  eager: true,
  import: 'default',
  query: '?url',
})
const philosophers_image = card_images['/explorar-filosofos.png'] || girls_image
const works_image = card_images['/explorar-obras.png'] || book_image

function pick_two(items) {
  const pool = [...items]
  return Array.from({ length: Math.min(pool.length, 2) }, () => {
    const [item] = pool.splice(Math.floor(Math.random() * pool.length), 1)
    return item
  })
}

async function load_featured_works() {
  return pick_two(await getWorks())
}

async function load_featured_people() {
  return pick_two(await getPhilosophers())
}

export default function ExplorePage({ onOpen: on_open }) {
  const works = useCollection(load_featured_works)
  const people = useCollection(load_featured_people)
  const featured_works = works.items ?? []
  const featured_people = people.items ?? []

  return (
    <main className="container editorial-page explore-page">
      <div className="explore-intro">
        <h1>O que muda quando você muda a pergunta?</h1>
        <p className="editorial-intro">Explore ideias que atravessaram séculos e descubra quem se atreveu a pensá-las.</p>
      </div>
      <nav className="explore-destinations" aria-label="Explore a filosofia">
        <SiteLink className="explore-destination explore-people" to="/filosofos">
          <span>Filósofos</span>
          <img src={philosophers_image} alt="" />
        </SiteLink>
        <SiteLink className="explore-destination explore-books" to="/biblioteca">
          <span>Obras</span>
          <img src={works_image} alt="" />
        </SiteLink>
      </nav>
      <nav className="explore-sections" aria-label="Mais seções">
        {[
          ['/noticias', 'Notícias'],
          ['/debate', 'Debate'],
          ['/simulado', 'Simulados'],
          ['/aulas', 'Aulas'],
        ].map(([path, name]) => <SiteLink key={path} to={path}>{name}</SiteLink>)}
      </nav>
      <div className="explore-highlights">
        <section aria-labelledby="featured-works">
          <h2 id="featured-works" className="catalog-heading">Obras para descobrir</h2>
          <CollectionStatus items={works.items} error={works.error} onRetry={works.retry} name="obras" />
          <div className="explore-picks">
            {featured_works.map(work => (
              <button className="explore-pick" type="button" key={work.id} onClick={() => on_open(work)}>
                <CatalogImage item={work} type="book" />
                <span>{work.title}</span>
                <small>{work.kind}</small>
              </button>
            ))}
          </div>
        </section>
        <section aria-labelledby="featured-people">
          <h2 id="featured-people" className="catalog-heading">Filósofos para conhecer</h2>
          <CollectionStatus items={people.items} error={people.error} onRetry={people.retry} name="filósofos" />
          <div className="explore-picks">
            {featured_people.map(person => (
              <button className="explore-pick" type="button" key={person.id} onClick={() => on_open(person)}>
                <CatalogImage item={person} type="portrait" />
                <span>{person.title}</span>
                {(person.school || person.period) && <small>{person.school || person.period}</small>}
              </button>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
