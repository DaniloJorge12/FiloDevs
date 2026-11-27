import hero_background from '../assets/banner-fundo.webp'
import hero_portrait from '../assets/explorar-estatuas.png'
import girl_figure from '../assets/menina-estudada.webp'
import studying_figure from '../assets/card-estudar-leve.webp'
import debating_figure from '../assets/card-debates.webp'
import news_figure from '../assets/card-noticias.webp'
import library_cover from '../assets/estante.webp'
import library_book from '../assets/livro.webp'
import connection_background from '../assets/connection-background.webp'
import logo from '../assets/logo.webp'
import reading_image from '../assets/maju-folheando.gif'
import thinking_image from '../assets/maju-pensando-lendo.gif'
import talking_image from '../assets/maju-falando.gif'
import searching_image from '../assets/maju-buscador.gif'

const pending_images = new Map()

export function preloadCatalogImages({ library, lessons }) {
  return preloadImages([
    hero_background,
    hero_portrait,
    girl_figure,
    studying_figure,
    debating_figure,
    news_figure,
    library_cover,
    library_book,
    connection_background,
    logo,
    reading_image,
    thinking_image,
    talking_image,
    searching_image,
    ...(library ?? []).map(subject => subject.image),
    ...(lessons ?? []).map(lesson => lesson.image),
  ])
}

export function preloadImages(urls) {
  return Promise.allSettled(
    [...new Set(urls)].filter(Boolean).map(url => {
      if (!pending_images.has(url)) {
        const image = new Image()
        image.src = url
        const ready = image.decode().catch(error => {
          pending_images.delete(url)
          throw error
        })
        pending_images.set(url, ready)
      }
      return pending_images.get(url)
    }),
  )
}
