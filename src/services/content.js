import { preloadImages } from './preload.js'

export { getHome, getLibrary, getExplore, getLessons } from '../data/placeholders.js'

const api_base = (
  import.meta.env?.VITE_API_URL || (import.meta.env?.DEV ? '' : 'https://filodevs-backend.onrender.com')
).replace(/\/+$/, '')
let news_request
const collection_requests = new Map()

function paragraphs(value) {
  return typeof value === 'string' ? value.split(/\r?\n/).map(line => line.trim()).filter(Boolean) : []
}

async function prepare_images(items) {
  return Promise.all(items.map(async item => {
    if (!item.image) return item
    const [result] = await preloadImages([item.image])
    return result.status === 'fulfilled' ? item : { ...item, image: null }
  }))
}

async function fetch_collection(endpoint, map_record) {
  const response = await fetch(`${api_base}/api/${endpoint}`, { signal: AbortSignal.timeout(60000) })
  const payload = await response.json()
  if ([400, 404].includes(response.status) && payload.message === 'Nenhum registro encontrado.') return []
  if (!response.ok) throw new Error(`Erro ao buscar ${endpoint} (HTTP ${response.status})`)
  const records = Array.isArray(payload) ? payload : payload[endpoint]
  if (!Array.isArray(records)) throw new Error(`Formato inválido na lista de ${endpoint}`)
  return prepare_images(records.map(map_record))
}

function collection(endpoint, map_record) {
  if (!collection_requests.has(endpoint)) {
    collection_requests.set(endpoint, fetch_collection(endpoint, map_record).catch(error => {
      collection_requests.delete(endpoint)
      throw error
    }))
  }
  return collection_requests.get(endpoint)
}

export function getPhilosophers() {
  return collection('filosofos', record => {
    const body = paragraphs(record.biografia || record.descricao)
    return {
      id: record.id,
      title: record.nome || 'Filósofo',
      description: body[0] || '',
      category: record.periodo || record.escolaFilosofica || 'Filósofos',
      image: record.urlImagem || record.imagem || null,
      body,
    }
  })
}

export function getWorks() {
  return collection('obras', record => {
    const body = paragraphs(record.descricao || record.resumo)
    const author = typeof record.autor === 'string' ? record.autor : record.autor?.nome || record.filosofo?.nome || ''
    return {
      id: record.id,
      title: record.titulo || record.nome || 'Obra',
      description: body[0] || '',
      category: author || 'Biblioteca',
      author,
      year: record.anoPublicacao || record.ano || '',
      image: record.urlImagem || record.urlCapa || record.capa || null,
      body,
      sourceUrl: record.urlObra || record.urlArquivo,
      sourceLabel: 'Abrir obra',
    }
  })
}

async function fetch_news() {
  const response = await fetch(`${api_base}/api/noticias`, { signal: AbortSignal.timeout(60000) })

  if (response.status === 404) {
    const payload = await response.json()
    if (payload.message === 'Nenhum registro encontrado.') return []
  }
  if (!response.ok) throw new Error(`Erro ao buscar notícias (HTTP ${response.status})`)

  const records = await response.json()
  if (!Array.isArray(records)) throw new Error('Formato inválido na lista de notícias')

  const articles = records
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

  return prepare_images(articles)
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
