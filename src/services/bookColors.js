import ColorThief from 'colorthief'

const cover_colors = new Map()
const thief = new ColorThief()
const default_colors = ['#5d4168', '#7a4944', '#48605a', '#695137', '#45586d']

export function coverColor(url) {
  if (!url) return Promise.resolve(null)
  if (!cover_colors.has(url)) {
    cover_colors.set(url, new Promise(resolve => {
      const image = new Image()
      const timeout = window.setTimeout(() => finish(null), 10000)
      function finish(color) {
        window.clearTimeout(timeout)
        image.onload = null
        image.onerror = null
        resolve(color)
      }
      image.crossOrigin = 'anonymous'
      image.onload = () => {
        try {
          finish(thief.getColor(image))
        } catch {
          finish(null)
        }
      }
      image.onerror = () => finish(null)
      image.src = url
    }))
  }
  return cover_colors.get(url)
}

export function spineStyle(rgb, index) {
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
