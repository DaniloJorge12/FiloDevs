import { useEffect, useState } from 'react'
import ColorThief from 'colorthief'

const cover_colors = new Map()
const thief = new ColorThief()
const default_colors = ['#5d4168', '#7a4944', '#48605a', '#695137', '#45586d']

function cover_color(url) {
  if (!cover_colors.has(url)) {
    const result = new Promise(resolve => {
      const image = new Image()
      image.crossOrigin = 'anonymous'
      image.onload = () => {
        try {
          resolve(thief.getColor(image))
        } catch {
          resolve(null)
        }
      }
      image.onerror = () => resolve(null)
      image.src = url
    })
    cover_colors.set(url, result)
  }
  return cover_colors.get(url)
}

function spine_style(rgb, index) {
  if (!rgb) return { '--book-color': default_colors[index % default_colors.length], '--book-ink': '#fffaf0' }
  const brightness = rgb.reduce((sum, value, channel) => {
    const c = value / 255
    return sum + (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4) * [.2126, .7152, .0722][channel]
  }, 0)

  return {
    '--book-color': `rgb(${rgb.join(', ')})`,
    '--book-ink': brightness > .179 ? '#181013' : '#fffaf0',
  }
}

export default function BookSpine({ book, index, onOpen: on_open }) {
  const [rgb, set_rgb] = useState(null)

  useEffect(() => {
    if (!book.image) return
    let active = true
    cover_color(book.image).then(color => {
      if (active) set_rgb(color)
    })
    return () => { active = false }
  }, [book.image])

  const color = spine_style(rgb, index)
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
