import CollectionStatus from './CollectionStatus.jsx'
import { getLessons } from '../services/content.js'
import useCollection from '../services/useCollection.js'
import ActionIcon from './ActionIcon.jsx'
import SiteLink from './SiteLink.jsx'
import girl_figure from '../assets/menina-estudada.webp'
import studying_figure from '../assets/card-estudar-leve.webp'
import debating_figure from '../assets/card-debates.webp'
import news_figure from '../assets/card-noticias.webp'

const shortcuts = [
  ['Estudar', 'Conceitos essenciais.', '/biblioteca', studying_figure, 'track-study'],
  ['Simulados', 'Coloque seu conhecimento em prática.', '/simulado', debating_figure, 'track-quiz'],
  ['Notícias', 'O que move o mundo.', '/noticias', news_figure, 'track-news'],
]

export default function StudySections({ active, gif }) {
  const { items, error, retry } = useCollection(getLessons, active)
  const lesson = items?.[0]
  return (
    <>
      <section className="highlights" aria-label="Destaques">
        <article className="lesson-highlight">
          <div className="lesson-portrait">
            <img src={girl_figure} alt="" />
          </div>
          <div className="lesson-highlight-copy">
            <p className="eyebrow">Aula em destaque</p>
            {lesson ? (
              <>
                <h2>{lesson.title}</h2>
                <SiteLink className="button button-primary" to={`/aulas?aula=${lesson.id}`}>
                  Ver aula <ActionIcon />
                </SiteLink>
              </>
            ) : <CollectionStatus items={items} error={error} onRetry={retry} name="aulas" gif={gif} modal={active} />}
          </div>
        </article>
        <article className="practice-highlight">
          <p className="eyebrow">Hora de praticar</p>
          <SiteLink className="practice-highlight-link" to="/simulado">
            <h2>O que você já aprendeu?</h2>
            <p>Responda às questões e teste seus conhecimentos de filosofia.</p>
            <span className="track-arrow" aria-hidden="true">
              <ActionIcon />
            </span>
          </SiteLink>
        </article>
      </section>

      <nav className="tracks" aria-label="Escolha o que explorar">
        {shortcuts.map(([title, description, to, figure, class_name]) => (
          <SiteLink className={`track ${class_name}`} to={to} key={to}>
            <span className="track-art">
              <img className="track-figure" src={figure} alt="" draggable="false" />
            </span>
            <span className="track-content">
              <span>
                <span className="track-title">{title}</span>
                <span className="track-description">{description}</span>
              </span>
              <span className="track-arrow" aria-hidden="true">
                <ActionIcon />
              </span>
            </span>
          </SiteLink>
        ))}
      </nav>
    </>
  )
}
