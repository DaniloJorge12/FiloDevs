const key = 'filodevs-account'

export function account_expiry(token) {
  try {
    const payload = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
    return Number(JSON.parse(atob(payload)).exp) * 1000 || 0
  } catch {
    return 0
  }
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

  const response = await fetch(`${import.meta.env.BASE_URL}api/usuarios${path}`, {
    method,
    headers,
    body: JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(20000),
  })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result) {
    const error = new Error(result?.error || 'Não foi possível acessar sua conta agora.')
    error.status = response.status
    throw error
  }
  return result
}

export function profile_request(account, method = 'GET', body) {
  return account_request(`/${encodeURIComponent(account.usuario.id)}`, body, method, account.token)
}
