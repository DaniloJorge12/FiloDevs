import { newsPath } from '../services/navigation.js'
import ActionIcon from '../components/ActionIcon.jsx'
import LibraryBanner from '../components/LibraryBanner.jsx'
import SiteLink from '../components/SiteLink.jsx'
import CollectionStatus from '../components/CollectionStatus.jsx'
import { getWorks } from '../services/content.js'
import useCollection from '../services/useCollection.js'

export default function LibraryPage({ subjects, subjectId: subject_id, articles, onOpen: on_open }) {
  const { items: works, error, retry } = useCollection(getWorks)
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

  return (
    <main className="container editorial-page library-page">
      <LibraryBanner />
      <section className="library-works" aria-labelledby="works-title">
        <h2 id="works-title" className="catalog-heading">Obras para conhecer</h2>
        <CollectionStatus items={works} error={error} onRetry={retry} name="obras" />
        {works?.length > 0 && (
          <div className="catalog-grid">
            {works.map(work => (
              <article key={work.id} className="editorial-card work-card">
                {work.image && <img src={work.image} alt="" />}
                <div>
                  {work.author && <p className="eyebrow">{work.author}</p>}
                  <h3>{work.title}</h3>
                  {work.year && <p className="work-year">{work.year}</p>}
                  {work.description && <p className="catalog-description">{work.description}</p>}
                  {(work.body.length > 0 || work.sourceUrl) && <button className="text-link" type="button" onClick={() => on_open(work)}>Ver obra <ActionIcon /></button>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      <h2 className="catalog-heading">Conceitos para estudar</h2>
      <div className="editorial-list">
        {(subjects ?? []).map((item) => (
          <article className="editorial-card library-row" key={item.id}>
            <div>
              <h2>{item.name}</h2>
              <p>{item.description}</p>
            </div>
            <SiteLink className="button button-light" to={`/biblioteca/${item.id}`} aria-label={`Estudar ${item.name}`}>
              Estudar <ActionIcon />
            </SiteLink>
          </article>
        ))}
      </div>
    </main>
  )
}
