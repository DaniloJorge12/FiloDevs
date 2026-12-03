const key = 'filodevs-account'

export function account_claims(token) {
  try {
    const payload = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(payload), character => character.charCodeAt(0))))
  } catch {
    return {}
  }
}

export function account_expiry(token) {
  return Number(account_claims(token).exp) * 1000 || 0
}

export function is_admin(account) {
  return account_expiry(account?.token) > Date.now() && account_claims(account?.token).role === 'ADMIN'
}

export function saved_account() {
  try {
    const account = JSON.parse(sessionStorage.getItem(key))
    if (account_expiry(account?.token) > Date.now()) return account
    sessionStorage.removeItem(key)
  } catch {
    return null
  }
  return null
}

export function save_account(account) {
  try {
    if (account) sessionStorage.setItem(key, JSON.stringify(account))
    else sessionStorage.removeItem(key)
  } catch {
    return
  }
}

export async function account_request(path, body, method = 'POST', token) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${import.meta.env?.BASE_URL ?? '/'}api/usuarios${path}`, {
    method,
    headers,
    body: JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(20000),
  })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result || result.sucesso === false) {
    const error = new Error(result?.error || result?.mensagem || 'Não foi possível acessar sua conta agora.')
    error.status = response.status
    throw error
  }
  const payload = result.dados ?? result
  return payload.item ? { ...payload, data: payload.item } : payload
}

export function profile_request(account, method = 'GET', body) {
  return account_request(`/${encodeURIComponent(account.usuario.id)}`, body, method, account.token)
}

export async function save_profile_phrase(account, phrase) {
  const frase = phrase === null ? null : phrase.trim()
  if (frase !== null && (!frase || frase.length > 180)) throw new Error('A frase deve ter até 180 caracteres.')
  const result = await profile_request(account, 'PUT', { frase })
  if (!result.data || String(result.data.id) !== String(account.usuario.id) || result.data.frase !== frase) {
    throw new Error('A API não confirmou a frase no perfil. Verifique se o backend está atualizado.')
  }
  return { ...account, usuario: { ...account.usuario, ...result.data } }
}
