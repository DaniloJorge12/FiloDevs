import ActionIcon from '../components/ActionIcon.jsx'
import { useState } from 'react'
import SiteLink from '../components/SiteLink.jsx'

export default function ExplorePage({ sections }) {
  const [open_id, set_open_id] = useState(null)

  return (
    <main className="container editorial-page">
      <h1>Siga a sua curiosidade.</h1>
      <p className="editorial-intro">Outras formas de aprender, participar e construir seu futuro.</p>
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
