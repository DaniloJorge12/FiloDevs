import ActionIcon from './ActionIcon.jsx'
import SiteLink from './SiteLink.jsx'
import girl_figure from '../assets/menina-estudada.png'
import studying_figure from '../assets/card-estudar.webp'
import debating_figure from '../assets/card-debates.webp'
import news_figure from '../assets/card-noticias.webp'

const shortcuts = [
  ['Estudar', 'Conceitos essenciais.', '/biblioteca', studying_figure, 'track-study'],
  ['Debates', 'Dois lados, novas ideias.', '/debate', debating_figure, 'track-debates'],
  ['Notícias', 'O que move o mundo.', '/noticias', news_figure, 'track-news'],
]

export default function StudySections({ ethics, debate, onOpen: on_open }) {
  return (
    <>
      <section className="highlights" aria-label="Destaques">
        <article className="lesson-highlight">
          <div className="lesson-portrait">
            <img src={girl_figure} alt="" loading="lazy" />
          </div>
          <div className="lesson-highlight-copy">
            <p className="eyebrow">{ethics.category}</p>
            <h2>{ethics.title}</h2>
            <p>{ethics.description}</p>
            <button className="button button-primary" type="button" onClick={() => on_open(ethics)}>
              Ler matéria <ActionIcon />
            </button>
          </div>
        </article>
        <article className="debate-highlight">
          <p className="eyebrow">{debate.category}</p>
          <SiteLink className="debate-highlight-link" to="/debate">
            <h2>{debate.title}</h2>
            <p>Escolha uma posição e comece o debate.</p>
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
              <img className="track-figure" src={figure} alt="" loading="lazy" draggable="false" />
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
