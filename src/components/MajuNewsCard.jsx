import ActionIcon from './ActionIcon.jsx'
import SiteLink from './SiteLink.jsx'

export default function MajuNewsCard({ article, onNavigate: on_navigate }) {
  const content = <><strong>{article.title}</strong><ActionIcon /></>

  return (
    <section className="maju-news" aria-label="Notícia relacionada">
      <p className="maju-news-intro">Encontrei uma notícia que pode te ajudar a entender melhor:</p>
      {article.preview && <span className="maju-news-preview">Notícia de teste</span>}
      {article.to ? (
        <SiteLink className="maju-news-card" to={article.to} onClick={on_navigate}>{content}</SiteLink>
      ) : (
        <a className="maju-news-card" href={article.url} target="_blank" rel="noopener noreferrer">{content}<span className="sr-only"> (abre em outra aba)</span></a>
      )}
    </section>
  )
}
