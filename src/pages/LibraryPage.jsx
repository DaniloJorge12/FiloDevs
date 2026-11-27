import { newsPath } from '../services/navigation.js'
import ActionIcon from '../components/ActionIcon.jsx'
import LibraryBanner from '../components/LibraryBanner.jsx'
import SiteLink from '../components/SiteLink.jsx'

export default function LibraryPage({ subjects, subjectId: subject_id, articles }) {
  if (!subjects) {
    return (
      <main className="container editorial-page">
        <p role="status">Não foi possível carregar a biblioteca.</p>
      </main>
    )
  }

  const subject = subjects.find((item) => item.id === subject_id)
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
      <div className="editorial-list">
        {subjects.map((item) => (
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
