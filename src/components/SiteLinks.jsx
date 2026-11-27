import SiteLink from './SiteLink.jsx'

const links = [
  ['inicio', 'Início'],
  ['explorar', 'Explorar'],
]

export default function SiteLinks({ page, label, children }) {
  return (
    <nav aria-label={label}>
      {links.map(([id, title]) => (
        <SiteLink key={id} to={`/${id}`} aria-current={page === id ? 'page' : undefined}>{title}</SiteLink>
      ))}
      {children}
    </nav>
  )
}
