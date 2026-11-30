import { useEffect, useRef, useState } from 'react'
import CollectionStatus from '../components/CollectionStatus.jsx'
import SiteLink from '../components/SiteLink.jsx'
import { getSchools } from '../services/content.js'
import useCollection from '../services/useCollection.js'
import book_image from '../assets/livro.webp'
import girls_image from '../assets/explorar-meninas.png'
import news_image from '../assets/card-noticias.webp'
import debate_image from '../assets/card-debates.webp'
import quiz_image from '../assets/aprendizado.webp'
import lessons_image from '../assets/card-estudar-leve.webp'

const card_images = import.meta.glob('/{explorar-filosofos,explorar-obras}.png', {
  eager: true,
  import: 'default',
  query: '?url',
})

const destinations = [
  ['/filosofos', 'Filósofos', 'people', card_images['/explorar-filosofos.png'] || girls_image],
  ['/biblioteca', 'Obras', 'books', card_images['/explorar-obras.png'] || book_image],
  ['/noticias', 'Notícias', 'news', news_image],
  ['/debate', 'Debate', 'debate', debate_image],
  ['/simulado', 'Simulados', 'quiz', quiz_image],
  ['/aulas', 'Aulas', 'lessons', lessons_image],
]

function fade(progress, start, end) {
  return Math.min(1, Math.max(0, (progress - start) / (end - start)))
}

function SchoolMap({ items, error, retry, gif, active }) {
  const count = items?.length ?? 0
  const rows = Math.max(4, 2 + Math.ceil((count - 8) / 2))
  const positions = [
    ...[1, 2, 3, 4].map(column => [1, column]),
    ...Array.from({ length: rows - 2 }, (_, index) => [index + 2, 4]),
    ...[4, 3, 2, 1].map(column => [rows, column]),
    ...Array.from({ length: rows - 2 }, (_, index) => [rows - index - 1, 1]),
  ]

  return count ? (
    <div className="school-orbit" style={{ '--orbit-rows': rows }}>
      <h2 id="school-map-title">Correntes<br />Filosóficas</h2>
      <ul aria-label="Correntes do catálogo">
        {items.map((school, index) => {
          const [row, column] = positions[Math.floor(index * positions.length / count)]
          return (
            <li key={school.id} style={{ gridArea: `${row} / ${column}`, '--orbit-delay': `${index * -0.73}s` }}>
              {school.title}
            </li>
          )
        })}
      </ul>
    </div>
  ) : (
    <div className="school-map-status">
      <h2 id="school-map-title">Correntes Filosóficas</h2>
      <CollectionStatus items={items} error={error} onRetry={retry} name="correntes filosóficas" gif={gif} modal={active} />
    </div>
  )
}

export default function ExplorePage({ gif }) {
  const schools = useCollection(getSchools)
  const page_ref = useRef(null)
  const stage_ref = useRef(null)
  const [scene, set_scene] = useState('intro')

  useEffect(() => {
    const page = page_ref.current
    const stage = stage_ref.current
    const reduced_motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let current_scene

    function update() {
      frame = 0
      const distance = Math.max(1, page.offsetHeight - stage.offsetHeight)
      const sticky_top = Number.parseFloat(window.getComputedStyle(stage).top) || 0
      const progress = Math.max(0, sticky_top - page.getBoundingClientRect().top) / distance
      const intro = 1 - fade(progress, .025, .29)
      const catalog = fade(progress, .10, .32) * (1 - fade(progress, .56, .78))
      const map = fade(progress, .60, .81)

      stage.style.setProperty('--intro-opacity', intro)
      stage.style.setProperty('--catalog-opacity', catalog)
      stage.style.setProperty('--map-opacity', map)

      const next_scene = reduced_motion.matches ? 'all' : progress < .25 ? 'intro' : progress < .71 ? 'catalog' : 'map'
      if (current_scene !== next_scene) {
        current_scene = next_scene
        set_scene(next_scene)
      }
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    reduced_motion.addEventListener('change', schedule)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reduced_motion.removeEventListener('change', schedule)
    }
  }, [])

  return (
    <main className="explore-page" ref={page_ref}>
      <div className="explore-stage" ref={stage_ref}>
        <section className="explore-scene explore-scene-intro" inert={scene !== 'intro' && scene !== 'all'} aria-hidden={scene !== 'intro' && scene !== 'all'}>
          <div className="explore-intro">
            <h1>O que muda quando você muda a pergunta?</h1>
            <p className="editorial-intro">Role para explorar</p>
          </div>
        </section>

        <nav className="explore-scene explore-scene-catalog" inert={scene !== 'catalog' && scene !== 'all'} aria-hidden={scene !== 'catalog' && scene !== 'all'} aria-label="Catálogo de filosofia">
          <div className="explore-destinations">
            {destinations.map(([path, title, style, image]) => (
              <SiteLink className={`explore-destination explore-${style}`} key={path} to={path}>
                <span>{title}</span>
                <img src={image} alt="" />
              </SiteLink>
            ))}
          </div>
        </nav>

        <section className="explore-scene explore-scene-map" inert={scene !== 'map' && scene !== 'all'} aria-hidden={scene !== 'map' && scene !== 'all'} aria-labelledby="school-map-title">
          <SchoolMap {...schools} gif={gif} active={scene === 'map' || scene === 'all'} />
        </section>
      </div>
    </main>
  )
}
