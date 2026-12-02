import { spineStyle } from '../services/bookColors.js'

export default function BookSpine({ book, index, rgb, onOpen: on_open }) {
  const color = spineStyle(rgb, index)
  return (
    <button
      className="book-spine"
      type="button"
      aria-haspopup="dialog"
      title={book.title}
      style={{ ...color, '--spine-lift': `${index % 4 * 5}px` }}
      onClick={() => on_open({ book, color })}
    >
      <strong>{book.title}</strong>
    </button>
  )
}
