import ActionIcon from '../components/ActionIcon.jsx'
import ArticleContent from '../components/ArticleContent.jsx'
import SiteLink from '../components/SiteLink.jsx'

export default function ArticlePage({ article, pending, error, onRetry: on_retry }) {
  return (
    <main className="container article-page">
      <SiteLink className="text-link back-link" to="/noticias">
        <ActionIcon name="left" /> Voltar às notícias
      </SiteLink>
      {pending && <p role="status">Carregando matéria…</p>}
      {error && (
        <div role="alert">
          <p>Não foi possível carregar a matéria.</p>
          <button className="text-link" type="button" onClick={on_retry}>Tentar novamente</button>
        </div>
      )}
      {!pending && !error && !article && <h1>Notícia não encontrada</h1>}
      {article && (
        <article>
          <ArticleContent content={article} heading="h1" titleId="article-title" />
        </article>
      )}
    </main>
  )
}
