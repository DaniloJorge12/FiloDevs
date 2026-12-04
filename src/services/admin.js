import { normalize } from './content.js'
import { is_admin } from './account.js'
import { apiItem, apiList } from './apiPayload.js'

const field = (name, label, type = 'text', extra = {}) => ({ name, label, type, ...extra })
const required = { required: true }
const optional = { nullable: true }

export const admin_resources = [
  { endpoint: 'noticias', label: 'Notícias', singular: 'notícia', title: 'titulo', detail: 'tipo', fields: [
    field('titulo', 'Título', 'text', required), field('resumo', 'Resumo', 'textarea', required),
    field('conteudoCompleto', 'Conteúdo completo', 'textarea', required), field('tipo', 'Tipo', 'text', required),
    field('dataPublicacao', 'Publicação', 'date', required), field('urlNoticia', 'Link da notícia', 'url', required),
    field('urlImagem', 'Link da imagem', 'url', optional),
  ] },
  { endpoint: 'filosofos', label: 'Filósofos', singular: 'filósofo', title: 'nome', detail: 'biografia', cascade: 'As obras associadas a este filósofo também serão excluídas.', fields: [
    field('nome', 'Nome', 'text', required), field('biografia', 'Biografia', 'textarea', optional),
    field('dataNascimento', 'Nascimento', 'date', optional), field('dataFalecimento', 'Falecimento', 'date', optional),
    field('urlImagem', 'Link da imagem', 'url', optional),
    field('correnteId', 'Corrente filosófica', 'relation', { required: true, resource: 'correntes-filosoficas' }),
  ] },
  { endpoint: 'obras', label: 'Obras', singular: 'obra', title: 'titulo', detail: 'tipo', fields: [
    field('titulo', 'Título', 'text', required), field('resumo', 'Resumo', 'textarea', required), field('tipo', 'Tipo', 'text', required),
    field('filosofoId', 'Filósofo', 'relation', { required: true, resource: 'filosofos' }),
    field('dataPublicacao', 'Publicação', 'date', optional), field('dataComposicao', 'Composição', 'date', optional),
    field('urlImagem', 'Link da capa', 'url', optional),
  ] },
  { endpoint: 'correntes-filosoficas', label: 'Correntes', singular: 'corrente', title: 'nome', detail: 'descricao', fields: [
    field('nome', 'Nome', 'text', required), field('descricao', 'Descrição', 'textarea', optional),
  ] },
  { endpoint: 'videos', label: 'Aulas', singular: 'aula', title: 'titulo', detail: 'url', fields: [
    field('titulo', 'Título', 'text', required), field('url', 'Link do vídeo', 'url', required), field('banner', 'Link da imagem', 'url', optional),
  ] },
  { endpoint: 'questoes', label: 'Questões', singular: 'questão', title: 'enunciado', detail: 'banca', fields: [
    field('enunciado', 'Enunciado', 'textarea', required), field('banca', 'Banca', 'text', optional), field('ano', 'Ano', 'number', optional),
    ...['A', 'B', 'C', 'D', 'E'].map(letter => field(`alternativa${letter}`, `Alternativa ${letter}`, 'textarea', letter === 'E' ? optional : required)),
    field('correta', 'Alternativa correta', 'select', { required: true, options: ['A', 'B', 'C', 'D', 'E'] }),
    field('correcao', 'Explicação da resposta', 'textarea', required),
  ] },
  { endpoint: 'carreiras-estagios', label: 'Carreiras e estágios', singular: 'oportunidade', title: 'titulo', detail: 'empresa', fields: [
    field('titulo', 'Título', 'text', required), field('tipo', 'Tipo', 'select', { required: true, options: [{ value: 'CARREIRA', label: 'Carreira' }, { value: 'ESTAGIO', label: 'Estágio' }] }),
    field('descricao', 'Descrição', 'textarea', required), field('curso', 'Curso', 'text', optional),
    field('empresa', 'Empresa', 'text', optional), field('link', 'Link', 'url', optional),
  ] },
  { endpoint: 'usuarios', label: 'Usuários', singular: 'usuário', title: 'nome', detail: 'email', fields: [
    field('nome', 'Nome', 'text', { required: true, maxLength: 100 }), field('email', 'E-mail', 'email', { required: true, maxLength: 254 }),
    field('senha', 'Senha', 'password', { createRequired: true, minLength: 8, maxLength: 72 }), field('frase', 'Frase do perfil', 'textarea', { nullable: true, maxLength: 180 }),
  ] },
]

export function adminValues(resource, record) {
  return Object.fromEntries(resource.fields.map(item => {
    const value = item.type === 'password' ? '' : record?.[item.name]
    if (item.type === 'select' && value != null) {
      const normalized = normalize(String(value)).trim()
      const options = item.options.map(option => typeof option === 'string' ? option : option.value)
      return [item.name, options.find(option => normalize(option) === normalized) ?? String(value)]
    }
    return [item.name, value == null ? '' : item.type === 'date' ? String(value).slice(0, 10) : String(value)]
  }))
}

export function adminBody(resource, values, record) {
  const initial = adminValues(resource, record)
  const body = {}
  for (const item of resource.fields) {
    const raw = String(values[item.name] ?? '')
    const value = item.type === 'password' ? raw : raw.trim()
    if (item.type === 'password' && !value && record) continue
    if (record && value === initial[item.name]) continue
    if ((item.required || (!record && item.createRequired)) && !value) throw new Error(`Preencha ${item.label.toLocaleLowerCase('pt-BR')}.`)
    if (item.maxLength && value.length > item.maxLength) throw new Error(`${item.label} deve ter até ${item.maxLength} caracteres.`)
    if (item.minLength && value && value.length < item.minLength) throw new Error(`${item.label} deve ter pelo menos ${item.minLength} caracteres.`)
    if (!value) {
      if (item.nullable) body[item.name] = null
      continue
    }
    if (item.type === 'select' && !item.options.some(option => (typeof option === 'string' ? option : option.value) === value)) throw new Error(`Selecione ${item.label.toLocaleLowerCase('pt-BR')}.`)
    if (item.type === 'url') {
      let url
      try { url = new URL(value) } catch { throw new Error(`${item.label} precisa ser um link válido.`) }
      if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw new Error(`${item.label} precisa ser um link HTTP ou HTTPS.`)
    }
    if (item.type === 'number' || item.type === 'relation') {
      const number = Number(value)
      if (!Number.isSafeInteger(number) || (item.type === 'relation' && number <= 0)) throw new Error(`${item.label} precisa ser um número válido.`)
      body[item.name] = number
    } else body[item.name] = value
  }
  if (resource.endpoint === 'questoes' && values.correta === 'E' && !String(values.alternativaE ?? '').trim()) throw new Error('Preencha a alternativa E antes de marcá-la como correta.')
  // The current backend clears alternativaE when omitted from an update.
  if (resource.endpoint === 'questoes' && record && Object.keys(body).length > 0 && !Object.hasOwn(body, 'alternativaE')) body.alternativaE = record.alternativaE ?? null
  return body
}

export async function adminRequest(account, resource, { method = 'GET', id, body, signal } = {}) {
  if (!is_admin(account)) throw Object.assign(new Error('Acesso reservado a administradores.'), { status: 403 })
  if (!admin_resources.some(item => item.endpoint === resource.endpoint)) throw new Error('Área administrativa inválida.')
  if (id !== undefined && (!Number.isSafeInteger(Number(id)) || Number(id) <= 0)) throw new Error('Registro inválido.')
  if (['PUT', 'DELETE'].includes(method) && id === undefined) throw new Error('Selecione um registro.')
  const response = await fetch(`${import.meta.env?.BASE_URL ?? '/'}api/${resource.endpoint}${id === undefined ? '' : `/${id}`}`, {
    method,
    headers: { Authorization: `Bearer ${account.token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(20000)]) : AbortSignal.timeout(20000),
    cache: 'no-store',
  })
  const payload = await response.json().catch(() => null)
  if (!response.ok || !payload || payload.sucesso === false) throw Object.assign(new Error(payload?.mensagem || payload?.error || `Não foi possível concluir a operação (${response.status}).`), { status: response.status })
  return method === 'GET' && id === undefined ? apiList(payload, resource.endpoint, 'correntes') : apiItem(payload)
}
