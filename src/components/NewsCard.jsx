import SiteLink from './SiteLink.jsx'
import { newsPath } from '../services/navigation.js'

export default function NewsCard({ article, onOpen }) {
  const copy = (
    <>
      {article.image && <img src={article.image} alt="" onError={event => { event.currentTarget.hidden = true }} />}
      <div className="news-copy">
        <h3>{article.title}</h3>
        {article.description && <p>{article.description}</p>}
      </div>
    </>
  )

  return (
    <article className="news-card">
      {onOpen ? (
        <button className="news-card-link" type="button" aria-label={article.title} aria-haspopup="dialog" onClick={onOpen}>
          {copy}
        </button>
      ) : <SiteLink className="news-card-link" to={newsPath(article)}>{copy}</SiteLink>}
    </article>
  )
}
