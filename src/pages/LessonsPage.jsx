import { useEffect, useRef, useState } from 'react'
import LoadingIndicator from '../components/LoadingIndicator.jsx'
import CollectionStatus, { CollectionError } from '../components/CollectionStatus.jsx'
import useCollection from '../services/useCollection.js'
import { getLessons } from '../services/content.js'

function LessonPlayer({ lesson, gif }) {
  const [buffering, set_buffering] = useState(false)
  const [error, set_error] = useState(false)

  const url = new URL(lesson.src)
  const host = url.hostname.replace(/^www\./, '')
  const youtube = ['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)
  const video_id = host === 'youtu.be' ? url.pathname.split('/')[1]
    : youtube ? (url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1])
    : null
  const embed = /^[\w-]{11}$/.test(video_id || '') ? `https://www.youtube-nocookie.com/embed/${video_id}` : null
  const [attempt, set_attempt] = useState(0)

  function retry() {
    set_error(false)
    set_attempt(value => value + 1)
  }

  return (
    <div className="lesson-player">
      {embed ? (
        <iframe src={embed} title={lesson.title} allowFullScreen />
      ) : (
        <video
          key={attempt}
          src={lesson.src}
          controls
          playsInline
          preload="metadata"
          poster={lesson.image || undefined}
          aria-label={lesson.title}
          onWaiting={() => set_buffering(true)}
          onPlaying={() => set_buffering(false)}
          onPause={() => set_buffering(false)}
          onCanPlay={() => set_buffering(false)}
          onError={() => {
            set_error(true)
            set_buffering(false)
          }}
        />
      )}
      {buffering && <LoadingIndicator gif={gif} label="Carregando vídeo…" />}
      {error && <CollectionError name="o vídeo" onRetry={retry} />}
    </div>
  )
}

export default function LessonsPage({ gif }) {
  const { items: lessons, error, retry } = useCollection(getLessons)
  const [selected_id, set_selected_id] = useState(() => new URLSearchParams(window.location.search).get('aula'))
  const shelf = useRef(null)

  const selected = lessons?.find((lesson) => String(lesson.id) === String(selected_id)) ?? lessons?.[0]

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
              {!selected.src && <p className="lesson-unavailable">Vídeo ainda indisponível.</p>}
            </div>
            {selected.src ? (
              <LessonPlayer key={selected.id} lesson={selected} gif={gif} />
            ) : (
              selected.image ? <img className="lesson-preview" src={selected.image} alt="" /> : <div className="lesson-preview" />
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
                <span className="lesson-banner">{lesson.image && <img src={lesson.image} alt="" onError={event => { event.currentTarget.hidden = true }} />}</span>
                <span>{lesson.title}</span>
              </button>
            ))}
          </section>
        </>
      ) : (
        <div className="lessons-status">
          <CollectionStatus items={lessons} error={error} onRetry={retry} name="aulas" gif={gif} modal />
        </div>
      )}
    </main>
  )
}
