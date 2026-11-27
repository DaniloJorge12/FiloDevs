export { getHome, getLibrary, getExplore, getLessons } from '../data/placeholders.js'

const api_base = (
  import.meta.env?.VITE_API_URL || (import.meta.env?.DEV ? '' : 'https://filodevs-backend.onrender.com')
).replace(/\/+$/, '')
let news_request

async function fetch_news() {
  const response = await fetch(`${api_base}/api/noticias`, { signal: AbortSignal.timeout(60000) })

  if (response.status === 404) {
    const payload = await response.json()
    if (payload.message === 'Nenhum registro encontrado.') return []
  }
  if (!response.ok) throw new Error(`Erro ao buscar notícias (HTTP ${response.status})`)

  const records = await response.json()
  if (!Array.isArray(records)) throw new Error('Formato inválido na lista de notícias')

  return records
    .map((record) => ({
      id: record.id,
      title: record.titulo,
      description: record.resumo,
      category: record.fonte,
      image: record.urlImagem || null,
      publishedAt: record.dataPublicacao,
      sourceUrl: record.urlNoticia,
      body: record.conteudoCompleto
        .split(/\r?\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
    }))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || b.id - a.id)
}

function normalize(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR')
}

export async function getNews({ query = '', category = '' } = {}) {
  news_request ??= fetch_news().catch((error) => {
    news_request = undefined
    throw error
  })

  const news = await news_request
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean)
  const articles = news.filter((article) => {
    if (category && article.category !== category) return false

    const text = normalize(`${article.title} ${article.description} ${article.category}`)
    const words = text.split(/[^\p{L}\p{N}]+/u)
    return terms.every((term) => (term.length <= 2 ? words.includes(term) : text.includes(term)))
  })

  return {
    categories: [...new Set(news.map((article) => article.category))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    featured: terms.length || category ? null : (news[0] ?? null),
    articles,
  }
}
