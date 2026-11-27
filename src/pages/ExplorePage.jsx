import ActionIcon from '../components/ActionIcon.jsx'
import { useState } from 'react'
import SiteLink from '../components/SiteLink.jsx'
import { newsPath } from '../services/navigation.js'

export default function ExplorePage({ sections, news }) {
  const [open_id, set_open_id] = useState(null)
  const latest = news?.articles[0]

  return (
    <main className="container editorial-page explore-page">
      <h1>Siga a sua curiosidade.</h1>
      <p className="editorial-intro">Outras formas de aprender, participar e construir seu futuro.</p>
      <nav className="explore-shortcuts" aria-label="Explore a filosofia">
        <SiteLink className="explore-shortcut" to="/biblioteca">
          <span className="eyebrow">Biblioteca</span>
          <h2>Abra uma nova ideia.</h2>
          <p>Encontre obras e leituras para seguir pensando.</p>
          <span className="text-link">Explorar obras <ActionIcon /></span>
        </SiteLink>
        <SiteLink className="explore-shortcut" to="/filosofos">
          <span className="eyebrow">Filósofos</span>
          <h2>Conheça quem perguntou.</h2>
          <p>Descubra os pensadores e suas formas de ver o mundo.</p>
          <span className="text-link">Conhecer filósofos <ActionIcon /></span>
        </SiteLink>
      </nav>
      <section className="explore-latest" aria-labelledby="latest-title">
        <h2 id="latest-title" className="catalog-heading">Acabou de chegar</h2>
        {latest ? (
          <SiteLink className={`explore-news-banner${latest.image ? '' : ' explore-news-text'}`} to={newsPath(latest)}>
            <div className="explore-news-copy">
              <p className="eyebrow">Última notícia{latest.category ? ` · ${latest.category}` : ''}</p>
              <h3>{latest.title}</h3>
              <p>{latest.description}</p>
              <span className="text-link">Ler notícia <ActionIcon /></span>
            </div>
            {latest.image && <img src={latest.image} alt="" />}
          </SiteLink>
        ) : (
          <div className="catalog-status" role="status">
            <p>{news === undefined ? 'Carregando a última notícia…' : news === null ? 'Não foi possível carregar a última notícia.' : 'Ainda não há notícias publicadas.'}</p>
            {news === null && <SiteLink className="text-link" to="/noticias">Ver notícias <ActionIcon /></SiteLink>}
          </div>
        )}
      </section>
      {sections ? (
        <div className="editorial-list">
          {sections.map((section) => {
            const expanded = open_id === section.id
            const panel_id = `explore-${section.id}`

            return (
              <article className="editorial-card explore-card" key={section.id}>
                {section.id === 'videos' ? (
                  <>
                    <h2>{section.title}</h2>
                    <p>{section.description}</p>
                    <SiteLink className="text-link explore-lesson-link" to="/aulas">
                      Ver aulas <ActionIcon />
                    </SiteLink>
                  </>
                ) : (
                  <>
                    <h2>{section.title}</h2>
                    <p>{section.description}</p>
                    <button
                      className="text-link"
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={panel_id}
                      aria-label={`${expanded ? 'Fechar' : 'Acessar'} ${section.title}`}
                      onClick={() => set_open_id(expanded ? null : section.id)}
                    >
                      {expanded ? 'Fechar' : 'Acessar'}{' '}
                      <span aria-hidden="true">
                        <ActionIcon name={expanded ? 'up' : 'right'} />
                      </span>
                    </button>
                    <div
                      id={panel_id}
                      className={`explore-panel${expanded ? ' explore-panel-open' : ''}`}
                      inert={!expanded}
                      aria-hidden={!expanded}
                    >
                      <div>
                        {section.items.length ? (
                          <ul className="explore-items">
                            {section.items.map((item) => (
                              <li key={item.title}>
                                <h3>{item.title}</h3>
                                <p>{item.text}</p>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="explore-empty">Ainda não há conteúdo publicado.</p>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <p role="status">Não foi possível carregar esta seção.</p>
      )}
    </main>
  )
}
