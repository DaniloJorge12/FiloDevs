import { useEffect, useState } from 'react'
import CatalogImage from './CatalogImage.jsx'
import LoadingIndicator from './MajuPensando.jsx'

export default function PhilosopherNews({ name }) {
  const [articles, set_articles] = useState(null)
  const [error, set_error] = useState(false)
  const [attempt, set_attempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({ nome: name })
    async function load_news() {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}api/filosofo-noticias?${params}`, { signal: controller.signal })
        if (!response.ok) throw new Error('Busca indisponível')
        const result = await response.json()
        if (!controller.signal.aborted) set_articles(result)
      } catch {
        if (!controller.signal.aborted) set_error(true)
      }
    }
    load_news()
    return () => controller.abort()
  }, [name, attempt])

  return (
    <section className="thinker-news">
      <h3>Notícias vistas por Maju</h3>
      {error ? (
        <button type="button" className="text-link" onClick={() => {
          set_error(false)
          set_attempt(value => value + 1)
        }}>Tentar buscar de novo</button>
      ) : articles === null ? (
        <LoadingIndicator label="Carregando notícias" />
      ) : articles.length === 0 ? (
        <p role="status">Nenhuma notícia encontrada.</p>
      ) : (
        <ul>
          {articles.map(article => (
            <li key={article.url}>
              <a href={article.url} target="_blank" rel="noopener noreferrer">
                <CatalogImage item={article} type="news" />
                <span>
                  <strong>{article.title}</strong>
                  {article.source && <small>{article.source}</small>}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
