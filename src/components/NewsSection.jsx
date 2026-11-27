import ActionIcon from './ActionIcon.jsx'
import SiteLink from './SiteLink.jsx'
import NewsCard from './NewsCard.jsx'

export default function NewsSection({ articles, error, pending }) {
  return (
    <section id="noticias" className="news" aria-labelledby="news-title">
      <h2 id="news-title">Ideias que estão acontecendo</h2>
      {pending && (
        <p className="news-status" role="status">
          Carregando notícias…
        </p>
      )}
      {error && (
        <p className="news-status" role="status">
          Não foi possível carregar as notícias.
        </p>
      )}
      {!pending && !error && articles.length === 0 && <p className="news-status">Nenhuma notícia publicada.</p>}
      <div className="news-grid">
        {articles.map((article) => (
          <NewsCard key={article.id} article={article} />
        ))}
      </div>
      <SiteLink className="text-link all-news" to="/noticias">
        Ver todas as notícias <ActionIcon />
      </SiteLink>
    </section>
  )
}
