import { preloadImages } from './preload.js'
import { apiList } from './apiPayload.js'

const configured_api = import.meta.env?.VITE_API_URL?.replace(/\/+$/, '')
const api = `${import.meta.env.BASE_URL}api`
let news_request
const collection_requests = new Map()

export function invalidateContent() {
  collection_requests.clear()
  news_request = undefined
}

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

async function fetch_collection(endpoint, map_record, field) {
  const base = configured_api && ['filosofos', 'obras'].includes(endpoint) ? `${configured_api}/api` : api
  const response = await fetch(`${base}/${endpoint}`, { signal: AbortSignal.timeout(20000) })
  const payload = await response.json()
  if ([400, 404].includes(response.status) && payload.message === 'Nenhum registro encontrado.') return []
  if (!response.ok) throw new Error(`Erro ao buscar ${endpoint} (HTTP ${response.status})`)
  const records = apiList(payload, field)
  const items = records.map(map_record)
  return endpoint === 'videos' ? items : prepare_images(items)
}

function collection(endpoint, map_record, field = endpoint) {
  if (!collection_requests.has(endpoint)) {
    collection_requests.set(endpoint, fetch_collection(endpoint, map_record, field).catch(error => {
      collection_requests.delete(endpoint)
      throw error
    }))
  }
  return collection_requests.get(endpoint)
}

function record_year(value) {
  const date = typeof value === 'string' ? new Date(value) : null
  return date && Number.isFinite(date.getTime()) ? date.getUTCFullYear() : null
}

function display_year(year) {
  if (year === null) return ''
  return year <= 0 ? `${1 - year} a.C.` : String(year)
}

function historical_period(year) {
  if (year === null) return ''
  if (year < 476) return 'Antiguidade'
  if (year < 1453) return 'Idade Média'
  if (year < 1789) return 'Idade Moderna'
  return 'Idade Contemporânea'
}

export function getPhilosophers() {
  return collection('filosofos', record => {
    const body = paragraphs(record.biografia || record.descricao)
    const birth_year = record_year(record.dataNascimento)
    const death_year = record_year(record.dataFalecimento)
    const school = record.corrente?.nome || record.escolaFilosofica || ''
    const period = record.periodo || historical_period(birth_year ?? death_year)
    return {
      id: record.id,
      title: record.nome || 'Filósofo',
      description: body[0] || '',
      category: school || period || 'Filósofos',
      school,
      schoolId: record.correnteId,
      period,
      years: [display_year(birth_year), display_year(death_year)].filter(Boolean).join(' – '),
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
      authorId: record.filosofoId ?? record.filosofo?.id,
      kind: record.tipo?.trim() || 'Outras obras',
      year: display_year(record_year(record.dataPublicacao || record.dataComposicao)) || record.anoPublicacao || record.ano || '',
      image: record.urlImagem || record.urlCapa || record.capa || null,
      body,
      sourceUrl: record.urlObra || record.urlArquivo,
      sourceLabel: 'Abrir obra',
    }
  })
}

function web_url(value) {
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

export function getCareers() {
  return collection('carreiras-estagios', record => ({
    id: record.id,
    title: record.titulo,
    type: normalize(record.tipo ?? '').trim(),
    description: record.descricao,
    course: record.curso,
    company: record.empresa,
    url: web_url(record.link),
  }))
}

export function getLessons() {
  return collection('videos', record => ({
    id: record.id,
    title: record.titulo,
    image: web_url(record.banner),
    src: web_url(record.url),
  }))
}

export function getSchools() {
  return collection('correntes-filosoficas', record => ({
    id: record.id,
    title: record.nome,
    description: record.descricao,
  }), 'correntes')
}

export function getQuestions() {
  return collection('questoes', record => ({
    id: record.id,
    prompt: record.enunciado,
    source: [record.banca, record.ano].filter(Boolean).join(' · '),
    options: Object.fromEntries([...'ABCDE'].map(letter => [letter, record[`alternativa${letter}`]])
      .filter(([, option]) => option)),
  }))
}

async function submit_answers(path, body) {
  const response = await fetch(`${api}/questoes/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  })
  const payload = await response.json()
  if (!response.ok || !payload.resultado) throw new Error('Não foi possível corrigir as respostas.')
  return payload.resultado
}

export function correctQuiz(respostas) {
  return submit_answers('corrigir', { respostas })
}

export function correctQuestion(id, resposta) {
  return submit_answers(`${id}/responder`, { resposta })
}

async function fetch_news() {
  const response = await fetch(`${api}/noticias`, { signal: AbortSignal.timeout(60000) })

  if (response.status === 404) {
    const payload = await response.json()
    if (payload.message === 'Nenhum registro encontrado.') return []
  }
  if (!response.ok) throw new Error(`Erro ao buscar notícias (HTTP ${response.status})`)

  const records = apiList(await response.json(), 'noticias')

  const articles = records
    .map((record) => ({
      id: record.id,
      title: record.titulo,
      description: record.resumo,
      category: record.fonte || record.tipo || 'Notícias',
      image: record.urlImagem || null,
      publishedAt: record.dataPublicacao,
      sourceUrl: record.urlNoticia,
      body: paragraphs(record.conteudoCompleto),
    }))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || b.id - a.id)

  return prepare_images(articles)
}

export function normalize(text) {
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
