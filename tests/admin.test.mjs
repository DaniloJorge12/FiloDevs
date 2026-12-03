import assert from 'node:assert/strict'
import { test } from 'node:test'
import { is_admin } from '../src/services/account.js'
import { apiItem, apiList } from '../src/services/apiPayload.js'
import { adminBody, adminRequest, adminValues, admin_resources } from '../src/services/admin.js'

const token = (role, expires = Date.now() / 1000 + 3600) => `header.${Buffer.from(JSON.stringify({ id: 99, role, exp: expires })).toString('base64url')}.signature`
const admin = { token: token('ADMIN'), usuario: { id: 99 } }
const resource = endpoint => admin_resources.find(item => item.endpoint === endpoint)

test('admin visibility follows backend JWT role and expiration, not editable profile data', () => {
  assert.equal(is_admin(admin), true)
  assert.equal(is_admin({ token: token('USER'), usuario: { role: 'ADMIN' } }), false)
  assert.equal(is_admin({ token: token('ADMIN', 0) }), false)
  assert.equal(is_admin({ token: 'invalid' }), false)
  assert.equal(is_admin(null), false)
})

test('both backend list contracts are accepted without treating malformed data as empty', () => {
  const rows = [{ id: 1 }]
  assert.deepEqual(apiList(rows), rows)
  assert.deepEqual(apiList({ dados: { itens: rows } }), rows)
  assert.deepEqual(apiList({ filosofos: rows }, 'filosofos'), rows)
  assert.deepEqual(apiList({ dados: { itens: [] } }), [])
  assert.deepEqual(apiItem({ dados: { item: rows[0] } }), rows[0])
  assert.throws(() => apiList({ sucesso: true }))
})

test('editing sends changed fields only and never overwrites an existing password or phrase', () => {
  const users = resource('usuarios')
  const record = { id: 7, nome: 'Marina', email: 'm@example.com', frase: 'Aprendo enquanto questiono.' }
  const values = adminValues(users, record)
  assert.equal(values.senha, '')
  assert.deepEqual(adminBody(users, values, record), {})
  assert.deepEqual(adminBody(users, { ...values, nome: 'Marina Costa' }, record), { nome: 'Marina Costa' })
  assert.deepEqual(adminBody(users, { ...values, frase: '' }, record), { frase: null })
})

test('relations are sent as integers and optional data can be explicitly cleared', () => {
  const books = resource('obras')
  const values = { ...adminValues(books), titulo: 'Livro', resumo: 'Resumo', tipo: 'Livro', filosofoId: '7' }
  const body = adminBody(books, values)
  assert.equal(body.filosofoId, 7)
  assert.equal(body.dataPublicacao, null)
  assert.throws(() => adminBody(books, { ...values, filosofoId: 'invalid' }))
  const video = resource('videos')
  assert.throws(() => adminBody(video, { titulo: 'Aula', url: 'javascript:alert(1)' }))
})

test('editing questions preserves alternativaE despite the backend omission behavior', () => {
  const questions = resource('questoes')
  const record = { id: 1, enunciado: 'Pergunta', banca: 'Banca', correta: 'A', correcao: 'Explicação', alternativaA: 'A', alternativaB: 'B', alternativaC: 'C', alternativaD: 'D', alternativaE: 'E' }
  const values = adminValues(questions, record)
  assert.deepEqual(adminBody(questions, { ...values, banca: 'Outra banca' }, record), { banca: 'Outra banca', alternativaE: 'E' })
  assert.throws(() => adminBody(questions, { ...values, correta: 'E', alternativaE: '' }, record))
})

test('non-admin requests are blocked before reaching the API', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('Must not be called') })
  await assert.rejects(adminRequest({ token: token('USER') }, resource('noticias')), error => error.status === 403)
  assert.equal(fetch.mock.callCount(), 0)
})

test('admin requests use the authenticated backend endpoints and propagate permission failures', async t => {
  const mocked = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/carreiras-estagios')
    assert.equal(options.headers.Authorization, `Bearer ${admin.token}`)
    return { ok: true, json: async () => ({ sucesso: true, dados: { itens: [{ id: 1, titulo: 'Estágio' }] } }) }
  })
  assert.equal((await adminRequest(admin, resource('carreiras-estagios')))[0].id, 1)
  mocked.mock.mockImplementation(async () => ({ ok: false, status: 403, json: async () => ({ sucesso: false, mensagem: 'Acesso negado.' }) }))
  await assert.rejects(adminRequest(admin, resource('obras'), { method: 'DELETE', id: 1 }), error => error.status === 403 && error.message === 'Acesso negado.')
})
