const endpoint = 'https://majuapidanpro.vercel.app/api/maju/chat'
const prompt = 'Você é a Maju, tutora de filosofia do FiloDevs. Responda em português do Brasil, em até duas frases claras. Ajude com filósofos, correntes, conceitos e história da filosofia. Para outros temas, convide a fazer uma pergunta sobre filosofia.'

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

  try {
    const result = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': key },
      body: JSON.stringify({
        messages: [{ role: 'user', content: question }],
        prompt,
        personality: false,
        search: 'never',
        max_tokens: 120,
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
      return send(200, { reply: data.reply })
    }
  } catch {
    return send(502, { error: 'Não consegui falar com a Maju. Tente de novo.' })
  }
  return send(502, { error: 'A Maju está indisponível no momento.' })
}
