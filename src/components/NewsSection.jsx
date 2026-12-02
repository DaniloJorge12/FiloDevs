import ActionIcon from './ActionIcon.jsx'
import SiteLink from './SiteLink.jsx'
import NewsCard from './NewsCard.jsx'
import LoadingIndicator from './LoadingIndicator.jsx'
import { CollectionError } from './CollectionStatus.jsx'

export default function NewsSection({ articles, error, pending, onRetry }) {
  return (
    <section id="noticias" className="news" aria-labelledby="news-title">
      <h2 id="news-title">Ideias que estão acontecendo</h2>
      {pending && (
        <LoadingIndicator label="Carregando notícias" />
      )}
      {!pending && error && (
        <CollectionError name="as notícias" onRetry={onRetry} />
      )}
      {!pending && !error && articles.length === 0 && <p className="news-status">Nenhuma notícia publicada.</p>}
      {!pending && !error && <div className="news-grid">
        {articles.map((article) => (
          <NewsCard key={article.id} article={article} />
        ))}
      </div>}
      <SiteLink className="text-link all-news" to="/noticias">
        Ver todas as notícias <ActionIcon />
      </SiteLink>
    </section>
  )
}
