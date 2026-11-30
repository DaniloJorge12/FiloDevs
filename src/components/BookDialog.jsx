import { useLayoutEffect, useRef, useState } from 'react'
import ActionIcon from './ActionIcon.jsx'

export default function BookDialog({ book, color, onClose: on_close }) {
  const dialog_ref = useRef(null)
  const [closing, set_closing] = useState(false)
  const [cover_failed, set_cover_failed] = useState(false)
  const has_cover = book.image && !cover_failed

  useLayoutEffect(() => {
    const dialog = dialog_ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function close() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) on_close()
    else set_closing(true)
  }

  return (
    <dialog
      className="book-dialog"
      ref={dialog_ref}
      style={color}
      data-closing={closing || undefined}
      aria-labelledby="book-title"
      onCancel={event => {
        event.preventDefault()
        close()
      }}
      onClick={event => {
        if (event.target === event.currentTarget) close()
      }}
      onAnimationEnd={event => {
        if (event.animationName === 'book-exit' && event.target === event.currentTarget) on_close()
      }}
    >
      <div className="book-spread">
        <button type="button" className="book-close" aria-label="Fechar livro" onClick={close}>
          <ActionIcon name="close" />
        </button>
        <div className="book-page book-illustration">
          {has_cover
            ? <img src={book.image} alt={`Capa de ${book.title}`} onError={() => set_cover_failed(true)} />
            : <div className="book-cover-fallback" aria-hidden="true">{book.title}</div>}
        </div>
        <div className="book-page book-information">
          <p className="eyebrow">{book.kind}</p>
          <h2 id="book-title">{book.title}</h2>
          {(book.author || book.year) && <p className="book-byline">{[book.author, book.year].filter(Boolean).join(' · ')}</p>}
          <div className="book-description">
            {book.body?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
          {book.sourceUrl && <a className="text-link book-source" href={book.sourceUrl} target="_blank" rel="noreferrer">
            {book.sourceLabel || 'Abrir obra'} <ActionIcon />
          </a>}
        </div>
        <div className="book-turn" aria-hidden="true">
          <div className="book-turn-cover">
            {has_cover ? <img src={book.image} alt="" onError={() => set_cover_failed(true)} /> : book.title}
          </div>
          <div className="book-turn-paper" />
        </div>
      </div>
    </dialog>
  )
}
