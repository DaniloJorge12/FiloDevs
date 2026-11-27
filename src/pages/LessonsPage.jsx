import { useEffect, useRef, useState } from 'react'
import LoadingIndicator from '../components/LoadingIndicator.jsx'
import { preloadImages } from '../services/preload.js'

function LessonPlayer({ lesson, gif }) {
  const [buffering, set_buffering] = useState(false)
  const [error, set_error] = useState(false)

  return (
    <div className="lesson-player">
      <video
        controls
        playsInline
        preload="metadata"
        poster={lesson.image}
        aria-label={lesson.title}
        onWaiting={() => set_buffering(true)}
        onPlaying={() => set_buffering(false)}
        onPause={() => set_buffering(false)}
        onCanPlay={() => set_buffering(false)}
        onError={() => {
          set_error(true)
          set_buffering(false)
        }}
      >
        {lesson.webm && <source src={lesson.webm} type="video/webm" />}
        <source
          src={lesson.src}
          type="video/mp4"
          onError={() => {
            set_error(true)
            set_buffering(false)
          }}
        />
      </video>
      {buffering && <LoadingIndicator gif={gif} label="Carregando vídeo…" />}
      {error && <p role="alert">Não foi possível abrir o vídeo.</p>}
    </div>
  )
}

export default function LessonsPage({ loadLessons: load_lessons, gif }) {
  const [lessons, set_lessons] = useState(null)
  const [selected_id, set_selected_id] = useState(null)
  const [failed, set_failed] = useState(false)
  const shelf = useRef(null)

  useEffect(() => {
    let active = true
    const started_at = performance.now()
    let timer

    async function load() {
      try {
        const items = await load_lessons()
        if (!active) return
        await preloadImages(items.map((lesson) => lesson.image))
        if (active) {
          const remaining = Math.max(0, 320 - (performance.now() - started_at))
          timer = window.setTimeout(() => set_lessons(items), remaining)
        }
      } catch {
        if (active) set_failed(true)
      }
    }

    load()
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [load_lessons])

  const selected = lessons?.find((lesson) => lesson.id === selected_id) ?? lessons?.[0]

  useEffect(() => {
    if (!selected) return

    function navigate(event) {
      if (
        !['ArrowLeft', 'ArrowRight'].includes(event.key) ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.target.closest?.('video, input, textarea, select, [contenteditable]')
      )
        return

      event.preventDefault()
      const index = lessons.indexOf(selected)
      const next = index + (event.key === 'ArrowRight' ? 1 : -1)
      const tile = shelf.current?.children[next]
      if (!tile) return

      set_selected_id(lessons[next].id)
      if (shelf.current.contains(document.activeElement)) tile.focus({ preventScroll: true })
      tile.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
    }

    window.addEventListener('keydown', navigate)
    return () => window.removeEventListener('keydown', navigate)
  }, [lessons, selected])

  return (
    <main className="container lessons-page" aria-label="Aulas">
      {selected ? (
        <>
          <section className="lesson-feature" aria-label="Aula selecionada">
            <div className="lesson-info">
              <p className="eyebrow">Aulas</p>
              <h1>{selected.title}</h1>
              <p>{selected.description}</p>
              {!selected.src && <p className="lesson-unavailable">Vídeo ainda indisponível.</p>}
            </div>
            {selected.src ? (
              <LessonPlayer key={selected.id} lesson={selected} gif={gif} />
            ) : (
              <img className="lesson-preview" src={selected.image} alt="" />
            )}
          </section>
          <section ref={shelf} className="lesson-shelf" aria-label="Todas as aulas">
            {lessons.map((lesson) => (
              <button
                key={lesson.id}
                type="button"
                className="lesson-tile"
                aria-pressed={selected.id === lesson.id}
                onClick={() => set_selected_id(lesson.id)}
              >
                <img src={lesson.image} alt="" />
                <span>{lesson.title}</span>
              </button>
            ))}
          </section>
        </>
      ) : (
        <div className="lessons-status">
          {failed ? (
            <p role="alert">Não foi possível carregar as aulas.</p>
          ) : lessons ? (
            <p role="status">Ainda não há aulas publicadas.</p>
          ) : (
            <LoadingIndicator gif={gif} label="Carregando aulas…" />
          )}
        </div>
      )}
    </main>
  )
}
