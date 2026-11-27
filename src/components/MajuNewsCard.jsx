import ActionIcon from './ActionIcon.jsx'
import SiteLink from './SiteLink.jsx'

export default function MajuNewsCard({ sources, onNavigate: on_navigate }) {
  return (
    <section className="maju-news" aria-label="Fontes encontradas">
      <p className="maju-news-intro">Notícias encontradas</p>
      <div className="maju-news-list">
        {sources.map(article => (
          <div key={article.url || article.to}>
            {article.preview && <span className="maju-news-preview">Notícia de teste</span>}
            {article.to ? (
              <SiteLink className="maju-news-card" to={article.to} title={article.title} onClick={on_navigate}><strong>{article.title}</strong><ActionIcon /></SiteLink>
            ) : (
              <a className="maju-news-card" href={article.url} title={article.title} target="_blank" rel="noopener noreferrer"><strong>{article.title}</strong><ActionIcon /><span className="sr-only"> (abre em outra aba)</span></a>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
