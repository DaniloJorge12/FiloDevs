const endpoint = 'https://majuapidanpro.vercel.app/api/maju/chat'
const prompt = 'Você é a Maju, tutora de filosofia do FiloDevs. Responda em português do Brasil, em até duas frases claras. Ajude com filósofos, correntes, conceitos e história da filosofia. Para outros temas, convide a fazer uma pergunta sobre filosofia. Se uma notícia das fontes pesquisadas ajudar a entender a pergunta, acrescente ao final [[noticia:URL_EXATA_DA_FONTE]]. Recomende no máximo uma notícia e use apenas uma URL presente nas fontes. Não recomende páginas gerais como se fossem notícias. Sem notícia relevante, não acrescente marcador. O site apresenta a recomendação separadamente, então não a anuncie no texto da resposta.'

function source_url(value) {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return null
    url.hash = ''
    return url.href
  } catch {
    return null
  }
}

function recommended_news(data) {
  const marker = /\[\[noticia:(https?:\/\/[^\]\s]+)\]\]/i.exec(data.reply)
  const selected_url = source_url(marker?.[1])
  if (!selected_url || !Array.isArray(data.sources)) return null
  const source = data.sources.find(item => source_url(item?.url) === selected_url)
  if (typeof source?.title !== 'string' || !source.title.trim()) return null
  return { title: source.title.trim(), url: selected_url }
}

export default async function maju_chat(request, response) {
  function send(status, data) {
    response.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    })
    response.end(JSON.stringify(data))
  }

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return send(405, { error: 'Método não permitido.' })
  }

  const content_type = request.headers['content-type']?.split(';')[0].trim().toLowerCase()
  if (content_type !== 'application/json') {
    return send(415, { error: 'Envie a pergunta em JSON.' })
  }

  let input = request.body
  try {
    if (input === undefined) {
      let size = 0
      const chunks = []
      for await (const chunk of request) {
        size += chunk.length
        if (size > 4096) return send(413, { error: 'A pergunta é muito longa.' })
        chunks.push(chunk)
      }
      input = Buffer.concat(chunks).toString('utf8')
    }
    if (typeof input === 'string') input = JSON.parse(input)
  } catch {
    return send(400, { error: 'Envie uma pergunta válida.' })
  }

  const question = typeof input?.question === 'string' ? input.question.trim() : ''
  if (!question || question.length > 500) {
    return send(400, { error: 'Escreva uma pergunta de até 500 caracteres.' })
  }

  const key = process.env.MAJU_API_KEY?.trim()
  if (!key) return send(503, { error: 'A Maju está indisponível no momento.' })

  const normalized_question = question.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR')
  const tag = ['web', 'noticias'].includes(input.tag)
    ? input.tag
    : /\b(noticias?|manchetes?|noticiario|atualidades)\b/.test(normalized_question) ? 'noticias' : 'web'

  try {
    const result = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': key },
      body: JSON.stringify({
        messages: [{ role: 'user', content: question }],
        prompt,
        personality: false,
        tag,
        search_provider: 'free',
        ...(input.search === 'never' ? { search: 'never' } : {}),
        max_tokens: 256,
      }),
      signal: AbortSignal.timeout(35000),
      redirect: 'error',
    })
    if (result.status === 429) {
      return send(429, { error: 'A Maju atingiu o limite de uso. Tente mais tarde.' })
    }
    const data = await result.json()
    if (data.error?.code === 'output_limit_too_low') {
      return send(422, { error: 'Tente uma pergunta mais específica para a Maju responder em poucas frases.' })
    }
    if (result.ok && typeof data.reply === 'string' && data.reply.trim()) {
      const reply = data.reply.replace(/\[\[noticia:[\s\S]*?(?:\]\]|$)/gi, '').trim()
      if (!reply) return send(502, { error: 'A Maju não respondeu. Tenta de novo?' })
      const news = input.search === 'never' ? null : recommended_news(data)
      return send(200, { reply, news })
    }
  } catch {
    return send(502, { error: 'Não consegui falar com a Maju. Tente de novo.' })
  }
  return send(502, { error: 'A Maju está indisponível no momento.' })
}
