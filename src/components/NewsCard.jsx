import SiteLink from './SiteLink.jsx'
import { newsPath } from '../services/navigation.js'

export default function NewsCard({ article }) {
  return (
    <article className="news-card">
      <SiteLink className="news-card-link" to={newsPath(article)}>
        {article.image && <img src={article.image} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true }} />}
        <div className="news-copy">
          <h3>{article.title}</h3>
          <p>{article.description}</p>
        </div>
      </SiteLink>
    </article>
  )
}
