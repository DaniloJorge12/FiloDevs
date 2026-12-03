const prompt = 'Você é a Maju, tutora de filosofia do FiloDevs. Responda em português do Brasil, em até duas frases claras. Ajude com filósofos, correntes, conceitos e história da filosofia. Para outros temas, convide a fazer uma pergunta sobre filosofia. Quando houver notícias pertinentes nas fontes pesquisadas, use esse contexto na resposta. O site apresenta as fontes separadamente; não invente títulos ou links.'
const news_prompt = 'Identifique apenas o assunto das notícias pesquisadas e o local, quando pertinente. Use a pergunta, o contexto da conversa e as fontes para identificar esse assunto. Retorne somente uma expressão com até 10 palavras, sem introdução, explicação, resumo, lista ou links. Exemplos: Atenas, na Grécia; ética na inteligência artificial. Não copie manchetes nem acrescente acontecimentos ou resultados. Não responda novamente à pergunta nem descreva as notícias.'

const phrase_prompt = 'Crie uma frase filosófica original em português, em primeira pessoa, com até 18 palavras, inspirada nas três palavras do usuário. Retorne apenas a frase, sem aspas, autor ou explicação.'

function news_intro(topic, sources) {
  if (sources.length === 0) return 'Os servidores Danpro estão índisponiveis no momento.'
  const subject = typeof topic === 'string'
    ? topic.trim().replace(/^(?:assunto|tema)\s*:\s*/i, '').split(/[;:\r\n]/, 1)[0].replace(/^["“”']+|["“”'.!?]+$/g, '').trim()
    : ''
  if (!subject || subject.length > 100 || subject.split(/\s+/).length > 12 || /[\r\n]|https?:|[.!?]|^(encontrei|aqui|claro|essas?|estas?)\b/i.test(subject)) {
    return 'Encontrei algumas notícias relacionadas ao assunto que conversamos.'
  }
  return `Encontrei algumas notícias sobre ${subject}.`
}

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

function source_cards(sources) {
  if (sources == null) return []
  if (!Array.isArray(sources)) throw new Error('Formato inválido no array de fontes.')
  const cards = []
  const seen = new Set()
  for (const source of sources) {
    const url = source_url(source?.url)
    if (!url || seen.has(url) || typeof source?.title !== 'string' || !source.title.trim()) continue
    cards.push({ title: source.title.trim(), url })
    seen.add(url)
    if (cards.length === 3) break
  }
  return cards
}

function safe_log_value(value, key) {
  if (!['string', 'number'].includes(typeof value)) return null
  let text = String(value)
  if (key) text = text.split(key).join('[redigido]')
  return text
    .replace(/\bBearer\s+[^\s,;"']+/gi, 'Bearer [redigido]')
    .replace(/((?:authorization|x-api-key|api[_ -]?key|access[_ -]?token|refresh[_ -]?token|token)["']?\s*[:=]\s*["']?)[^\s,;"'}]+/gi, '$1[redigido]')
    .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, '[redigido]')
    .replace(/[\r\n\t]/g, ' ')
    .slice(0, 400)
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
    return send(405, { error: 'Você está alterando componentes internos. Este é um projeto educacional!' }) //Por que eu não iria fazer POST??
  }

  const content_type = request.headers['content-type']?.split(';')[0].trim().toLowerCase()
  if (content_type !== 'application/json') {
    return send(415, { error: 'Você está alterando componentes internos. Este é um projeto educacional!' })
  }

  let input = request.body
  try {
    if (input === undefined) {
      let size = 0
      const chunks = []
      for await (const chunk of request) {
        size += chunk.length
        if (size > 81920) return send(413, { error: 'A pergunta é muito longa.' })
        chunks.push(chunk)
      }
      input = Buffer.concat(chunks).toString('utf8')
    }
    if (typeof input === 'string') input = JSON.parse(input)
  } catch {
    return send(400, { error: 'Envie uma pergunta.' })
  }

  const question = typeof input?.question === 'string' ? input.question.trim() : ''
  if (!question || question.length > 500) {
    return send(400, { error: 'Escreva uma pergunta de até 500 caracteres.' })
  }

  const profile_phrase = input.tag === 'frase-perfil'
  if (profile_phrase) {
    const words = question.split(/[\s,;]+/u).filter(Boolean)
    if (words.length !== 3 || !words.every(word => /^[\p{L}\p{M}][\p{L}\p{M}-]{0,29}$/u.test(word))) {
      return send(400, { error: 'Envie três palavras para criar sua frase.' })
    }
  }

  const key = process.env.MAJU_API_KEY?.trim()
  const endpoint = process.env.MAJU_API_URL?.trim()
  function log_failure(status, error) {
    console.error('[maju-chat]', {
      status,
      error: {
        code: safe_log_value(error?.code || error?.cause?.code || error?.name || 'upstream_error', key),
        message: safe_log_value(error?.message || 'Falha na comunicação com a Maju.', key),
      },
    })
  }
  if (!key) {
    log_failure(null, { code: 'missing_api_key', message: 'Houve um problema com a autênticação da Maju. Estamos tentando resolver...' })
    return send(503, { error: 'Houve um problema com a disponibilidade da Maju. Estamos tentando resolver...' })
  }
  if (!endpoint) {
    log_failure(null, { code: 'missing_api_url', message: 'Houve um problema com a conexão da Maju. Estamos tentando resolver...' })
    return send(503, { error: 'Houve um problema com a disponibilidade da Maju. Estamos tentando resolver...' })
  }

  const tag = input.tag === 'noticias' ? 'noticias' : 'web'
  const context = typeof input.context === 'string' ? input.context.trim().slice(0, 1600) : ''
  const history = !profile_phrase && tag === 'web' && Array.isArray(input.history)
    ? input.history.slice(-6).flatMap(turn => {
        if (typeof turn?.question !== 'string' || typeof turn.reply !== 'string') return []
        const previous_question = turn.question.trim().slice(0, 500)
        const previous_reply = turn.reply.trim().slice(0, 1600)
        return previous_question && previous_reply ? [
          { role: 'user', content: previous_question },
          { role: 'assistant', content: previous_reply },
        ] : []
      })
    : []
  let upstream_status = null

  try {
    const result = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': key },
      body: JSON.stringify({
        messages: [
          ...history,
          ...(tag === 'noticias' && context ? [{ role: 'assistant', content: context }] : []),
          { role: 'user', content: question },
        ],
        prompt: profile_phrase ? phrase_prompt : tag === 'noticias' ? news_prompt : prompt,
        personality: false,
        tag,
        search_provider: 'free',
        search: tag === 'noticias' ? 'always' : 'never',
        max_tokens: profile_phrase ? 96 : 256,
      }),
      signal: AbortSignal.timeout(35000),
      redirect: 'error',
    })
    upstream_status = result.status
    let data
    try {
      data = await result.json()
    } catch {
      log_failure(upstream_status, { code: 'invalid_json', message: 'A Maju não soube te responder como esperávamos.' })
      return send(result.status === 429 ? 429 : 502, { error: result.status === 429 ? 'A Maju está cansada de responder por hoje.' : 'A Maju não responde. Tente de novo.' })
    }
    if (!result.ok) {
      log_failure(upstream_status, data?.error)
      if (result.status === 429) return send(429, { error: 'A Maju cansou de responder, volte daqui a pouco.' })
      if (data?.error?.code === 'output_limit_too_low') {
        return send(422, { error: 'Sua pergunta está grande demais para a Maju entender. Seja mais direto.' })
      }
      return send(502, { error: 'Não consegui falar com a Maju. Tente de novo.' })
    }
    if (tag !== 'noticias' && (typeof data?.reply !== 'string' || !data.reply.trim())) {
      log_failure(upstream_status, data?.error || { code: 'invalid_reply', message: 'A Maju não respondeu de forma clara, pode perguntar outra coisa?' })
      return send(502, { error: 'A Maju não respondeu. Tenta de novo?' })
    }
    let sources = []
    if (profile_phrase) {
      const phrase = data.reply.trim().replace(/^["“”]+|["“”]+$/gu, '').trim()
      if (phrase.length > 180 || phrase.split(/\s+/u).length > 24 || /[\r\n]/u.test(phrase)) {
        return send(502, { error: 'A frase ficou longa demais. Tente novamente com suas três palavras.' })
      }
      return send(200, { reply: phrase, sources: [] })
    }
    try {
      sources = tag === 'noticias' ? source_cards(data?.sources) : []
    } catch {
      log_failure(upstream_status, { code: 'invalid_sources', message: 'Não foi possível entregar noticias para esta conversa.' })
    }
    return send(200, { reply: tag === 'noticias' ? news_intro(data?.reply, sources) : data.reply.trim(), sources })
  } catch (error) {
    log_failure(upstream_status, error)
    return send(502, { error: 'A Maju está com problemas para entender. Já estamos resolvendo...' })
  }
}
