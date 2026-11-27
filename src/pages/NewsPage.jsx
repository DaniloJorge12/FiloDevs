import ActionIcon from '../components/ActionIcon.jsx'
import { useEffect, useRef, useState } from 'react'
import LoadingIndicator from '../components/LoadingIndicator.jsx'
import NewsCard from '../components/NewsCard.jsx'
import { getNews } from '../services/content.js'

const page_size = 6

export default function NewsPage({
  initialResult: initial_result,
 
  onNewsLoaded: on_news_loaded,
  onRetry: on_retry,
  gif,
}) {
  const [page, set_page] = useState(1)
  const results_heading = useRef(null)
  const search_input = useRef(null)
  const [search_text, set_search_text] = useState('')
  const [request, set_request] = useState(null)
  const [display, set_display] = useState(null)

  const [selected_sources, set_selected_sources] = useState([])
  const filter_menu = useRef(null)
  const pending = request ? display?.revision !== request.revision : initial_result === undefined

  useEffect(() => {
    if (!request) return

    let active = true
    const timer = window.setTimeout(async () => {
      try {
        const result = await getNews(request)
        if (active) {
          if (!request.query) on_news_loaded(result)
          set_display({ result, error: false, revision: request.revision })
        }
      } catch {
        if (active) {
          set_display((current) => ({ ...current, error: true, revision: request.revision }))
        }
      }
    }, 150)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [request, on_news_loaded])

  useEffect(() => {
    function focus_search(event) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        event.preventDefault()
        search_input.current?.focus()
      }
    }

    window.addEventListener('keydown', focus_search)
    return () => window.removeEventListener('keydown', focus_search)
  }, [])

  function change_page(next_page) {
    set_page(next_page)
    results_heading.current?.focus()
  }

  function update_search(query) {
    set_page(1)
    set_request((current) => ({ query, revision: (current?.revision ?? 0) + 1 }))
  }

  function change_search_text(event) {
    const text = event.target.value
    set_search_text(text)
    if (text.trim() !== (request?.query ?? '')) update_search(text.trim())
  }

  const { result, error, revision } = display ?? {
    result: initial_result,
    error: initial_result === null,
    revision: 0,
  }
  const sources = result?.categories ?? []
  const available_sources = sources.filter((source) => !selected_sources.includes(source))
  const articles = (result?.articles ?? []).filter(
    (article) => selected_sources.length === 0 || selected_sources.includes(article.category),
  )

  function toggle_source(source) {
    set_page(1)
    set_selected_sources((current) =>
      current.includes(source) ? current.filter((item) => item !== source) : [...current, source],
    )
  }

  const page_count = Math.ceil(articles.length / page_size)
  const first_page = Math.max(1, Math.min(page - 2, page_count - 4))
  const page_numbers = Array.from({ length: Math.min(page_count, 5) }, (_, index) => first_page + index)
  const visible_articles = articles.slice((page - 1) * page_size, page * page_size)

  return (
    <main className="container news-page">
      <p className="eyebrow">Leia o presente</p>
      <h1>Notícias</h1>
      <p className="news-intro">Ideias, acontecimentos e reflexões do mundo atual.</p>

      <div className="news-toolbar">
        <div className="news-source-filters" role="group" aria-label="Filtrar por fonte">
          <details
            ref={filter_menu}
            className="news-filter-menu"
            onKeyDown={(event) => {
              if (event.key === 'Escape' && filter_menu.current.open) {
                filter_menu.current.open = false
                filter_menu.current.querySelector('summary').focus()
              }
            }}
          >
            <summary>
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M3 5h18l-7 8v6l-4-2v-4z" />
              </svg>
              Adicionar filtro{' '}
              <span aria-hidden="true">
                <ActionIcon name="down" />
              </span>
            </summary>
            <div className="news-filter-options">
              {available_sources.length === 0 && <p>Nenhuma fonte disponível.</p>}
              {available_sources.map((source) => (
                <button
                  key={source}
                  type="button"
                  onClick={() => {
                    toggle_source(source)
                    filter_menu.current.open = false
                    filter_menu.current.querySelector('summary').focus()
                  }}
                >
                  {source}
                </button>
              ))}
            </div>
          </details>
          {selected_sources.map((source) => (
            <button
              className="news-filter-chip"
              key={source}
              type="button"
              aria-label={`Remover filtro ${source}`}
              onClick={() => {
                toggle_source(source)
                filter_menu.current.querySelector('summary').focus()
              }}
            >
              {source}{' '}
              <span aria-hidden="true">
                <ActionIcon name="close" />
              </span>
            </button>
          ))}
        </div>
        <div className="news-search" role="search">
          <label className="sr-only" htmlFor="news-search">
            Pesquisar notícias
          </label>
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>
          <input
            ref={search_input}
            id="news-search"
            type="search"
            disabled={!initial_result}
            value={search_text}
            placeholder="Pesquisar notícias..."
            onChange={change_search_text}
          />
          <span className="news-search-shortcut" aria-hidden="true">
            <kbd>Ctrl</kbd>
            <kbd>K</kbd>
          </span>
        </div>
      </div>

      <div className="news-list-heading">
        <h2 ref={results_heading} className="news-list-title" tabIndex={-1}>
          Últimas notícias
        </h2>
        <span role="status">
          {!pending && !error && `${articles.length} ${articles.length === 1 ? 'resultado' : 'resultados'}`}
        </span>
      </div>

      {pending && <LoadingIndicator gif={gif} label="Buscando notícias…" />}

      {!pending && error && (
        <div className="news-status" role="alert">
          <p>Não foi possível carregar as notícias.</p>
          <button className="text-link" type="button" onClick={on_retry}>
            Tentar de novo
          </button>
        </div>
      )}

      {result && (!error || pending) && (
        <div className={`news-results${pending ? ' news-results-pending' : ''}`} aria-busy={pending} inert={pending}>
          <div key={revision} className="content-enter">
            {articles.length === 0 && <p>Nenhuma notícia encontrada. Tente outro termo ou outra fonte.</p>}
            <section className="news-grid" aria-label="Lista de notícias">
              {visible_articles.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </section>
            {page_count > 1 && (
              <nav className="news-pagination" aria-label="Paginação das notícias">
                <button
                  className="news-page-step"
                  type="button"
                  aria-label="Página anterior"
                  disabled={page === 1}
                  onClick={() => change_page(page - 1)}
                >
                  <ActionIcon name="previous" />
                </button>
                {page_numbers.map((number) => (
                  <button
                    key={number}
                    type="button"
                    aria-label={`Página ${number} de ${page_count}`}
                    aria-current={page === number ? 'page' : undefined}
                    onClick={() => change_page(number)}
                  >
                    {number}
                  </button>
                ))}
                <button
                  className="news-page-step"
                  type="button"
                  aria-label="Próxima página"
                  disabled={page === page_count}
                  onClick={() => change_page(page + 1)}
                >
                  <ActionIcon name="next" />
                </button>
              </nav>
            )}
          </div>
        </div>
      )}
    </main>
  )
}
