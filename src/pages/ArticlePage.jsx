import ActionIcon from '../components/ActionIcon.jsx'
import ArticleContent from '../components/ArticleContent.jsx'
import SiteLink from '../components/SiteLink.jsx'
import LoadingIndicator from '../components/LoadingIndicator.jsx'
import { CollectionError } from '../components/CollectionStatus.jsx'

export default function ArticlePage({ article, pending, error, onRetry: on_retry }) {
  return (
    <main className="container article-page">
      <SiteLink className="text-link back-link" to="/noticias">
        <ActionIcon name="left" /> Voltar às notícias
      </SiteLink>
      {pending && <LoadingIndicator label="Carregando matéria" />}
      {!pending && error && (
        <CollectionError name="a matéria" onRetry={on_retry} />
      )}
      {!pending && !error && !article && <h1>Notícia não encontrada</h1>}
      {!pending && !error && article && (
        <article>
          <ArticleContent content={article} heading="h1" titleId="article-title" />
        </article>
      )}
    </main>
  )
}
