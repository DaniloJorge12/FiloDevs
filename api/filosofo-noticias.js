const cache = new Map()

function http_url(value) {
  if (typeof value !== 'string') return ''
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''
  } catch {
    return ''
  }
}

function list(value) {
  return Array.isArray(value) ? value : value ? [value] : []
}

async function serp_articles(query, key) {
  const url = new URL('https://serpapi.com/search.json')
  url.search = new URLSearchParams({ engine: 'google_news', q: query, gl: 'br', hl: 'pt', api_key: key })
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) })
  if (!response.ok) throw new Error('Google Notícias indisponível')
  const payload = await response.json()
  if (payload.error) throw new Error('Google Notícias indisponível')
  return list(payload.news_results).flatMap(result => {
    const entries = result.link ? [result, ...list(result.stories)] : list(result.stories)
    return entries.map(article => ({
      title: article.title,
      link: article.link,
      image: article.thumbnail,
      source: article.source?.name || article.source,
    }))
  })
}

function xml_text(value = '') {
  const cdata = /^<!\[CDATA\[([\s\S]*)\]\]>$/.exec(value.trim())
  if (cdata) return cdata[1].trim()
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
  return value.trim().replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (entity, code) => {
    if (code[0] !== '#') return entities[code.toLowerCase()] ?? entity
    const hex = code[1].toLowerCase() === 'x'
    const point = Number.parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10)
    return point <= 0x10ffff ? String.fromCodePoint(point) : entity
  })
}

function rss_field(item, tag) {
  return xml_text(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i').exec(item)?.[1])
}

async function rss_articles(query) {
  const url = new URL('https://news.google.com/rss/search')
  url.search = new URLSearchParams({ q: query, hl: 'pt-BR', gl: 'BR', ceid: 'BR:pt-419' })
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) })
  if (!response.ok) throw new Error('Google Notícias indisponível')
  const xml = await response.text()
  if (xml.length > 1_000_000 || /<!DOCTYPE/i.test(xml)) throw new Error('Feed inválido')
  if (!/<rss[\s>]/i.test(xml) || !/<channel[\s>]/i.test(xml)) throw new Error('Feed inválido')
  return Array.from(xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi), ([, item]) => {
    const source = rss_field(item, 'source')
    const title_text = rss_field(item, 'title')
    const suffix = ` - ${source}`
    const title = source && title_text.endsWith(suffix)
      ? title_text.slice(0, -suffix.length)
      : title_text
    return {
      title,
      link: rss_field(item, 'link'),
      source,
      image: xml_text(/<media:(?:thumbnail|content)\b[^>]*\burl=(["'])(.*?)\1/i.exec(item)?.[2]),
    }
  })
}

export default async function filosofo_noticias(request, response) {
  function send(status, data) {
    response.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': status === 200 ? 'public, max-age=300' : 'no-store',
    })
    response.end(JSON.stringify(data))
  }

  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    return send(405, { error: 'Método não permitido.' })
  }

  const name = new URL(request.url, 'http://localhost').searchParams.get('nome')?.trim()
  if (!name || name.length > 120 || !/[\p{L}]/u.test(name)) return send(400, { error: 'Informe o nome do filósofo.' })

  const cache_key = name.toLocaleLowerCase('pt-BR')
  const cached = cache.get(cache_key)
  if (cached && cached.expires > Date.now()) return send(200, cached.articles)

  const query = `"${name.replaceAll('"', '')}"`
  const key = process.env.SERPAPI_API_KEY?.trim()
  try {
    const source_articles = key
      ? await serp_articles(query, key).catch(() => rss_articles(query))
      : await rss_articles(query)
    const seen = new Set()
    const articles = []

    for (const article of source_articles) {
      const link = http_url(article.link)
      if (!link || seen.has(link) || typeof article.title !== 'string' || !article.title.trim()) continue
      seen.add(link)
      articles.push({
        title: article.title.trim(),
        url: link,
        source: typeof article.source === 'string' ? article.source.trim() : '',
        image: http_url(article.image),
      })
      if (articles.length === 3) break
    }

    if (cache.size >= 100) cache.delete(cache.keys().next().value)
    cache.set(cache_key, { articles, expires: Date.now() + 300_000 })
    return send(200, articles)
  } catch {
    return send(502, { error: 'Não foi possível buscar notícias agora.' })
  }
}
