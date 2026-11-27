const key = 'filodevs-account'

export function saved_account() {
  try {
    const account = JSON.parse(sessionStorage.getItem(key))
    const payload = account?.token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
    if (payload && JSON.parse(atob(payload)).exp * 1000 > Date.now()) return account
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

export async function account_request(path, body) {
  const response = await fetch(`${import.meta.env.BASE_URL}api/usuarios${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result) {
    const error = new Error(result?.error || 'Não foi possível acessar sua conta agora.')
    error.status = response.status
    throw error
  }
  return result
}
