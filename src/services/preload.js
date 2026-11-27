import hero_background from '../assets/banner-fundo.png'
import library_cover from '../assets/estante.webp'
import library_book from '../assets/livro.webp'
import hero_portrait from '../assets/banner-danpro.png'

export function preloadCatalogImages({ library }) {
  const urls = new Set([
    hero_background,
    hero_portrait,
    library_cover,
    library_book,
    ...(library ?? []).map((subject) => subject.image),
  ])

  return preloadImages(urls)
}

export function preloadImages(urls) {
  return Promise.allSettled(
    [...urls].filter(Boolean).map((url) => {
      const image = new Image()
      image.src = url
      return image.decode()
    }),
  )
}
