import SiteLink from './SiteLink.jsx'

const links = [
  ['inicio', 'Início'],
  ['explorar', 'Explorar'],
  ['noticias', 'Notícias'],
  ['biblioteca', 'Biblioteca'],
  ['debate', 'Debate'],
  ['simulado', 'Simulado'],
  ['aulas', 'Aulas'],
]

export default function SiteLinks({ page, label }) {
  return (
    <nav aria-label={label}>
      {links.map(([id, title]) => (
        <SiteLink key={id} to={`/${id}`} aria-current={page === id ? 'page' : undefined}>{title}</SiteLink>
      ))}
    </nav>
  )
}
