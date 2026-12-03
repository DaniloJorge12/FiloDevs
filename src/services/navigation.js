const base = import.meta.env.BASE_URL

export function siteUrl(path) {
  return `${base}${path.replace(/^\//, '')}`
}

export function getCurrentPath() {
  const path = window.location.pathname.startsWith(base)
    ? window.location.pathname.slice(base.length)
    : window.location.pathname.slice(1)

  const route = path.replace(/\/$/, '') || 'inicio'
  const current = route === 'debate' ? 'simulado' : route.startsWith('biblioteca/') ? 'biblioteca' : route
  return `/${current}${window.location.search}`
}

export function migrateOldAddress() {
  const hash = window.location.hash
  if (hash === '#inicio' || hash.startsWith('#/')) {
    const path = hash === '#inicio' ? '/inicio' : hash.slice(1)
    window.history.replaceState(null, '', siteUrl(path))
  }
  const route = window.location.pathname.startsWith(base) ? window.location.pathname.slice(base.length) : window.location.pathname.slice(1)
  if (/^debate\/?$|^biblioteca\//u.test(route)) window.history.replaceState(null, '', siteUrl(getCurrentPath()))
}

export function newsPath(article) {
  const slug = article.title
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  return `/noticias/${slug ? `${slug}-` : ''}${encodeURIComponent(article.id)}`
}
