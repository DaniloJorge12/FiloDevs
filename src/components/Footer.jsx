import SiteLink from './SiteLink.jsx'

export default function Footer({ page }) {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <SiteLink className="brand" to="/inicio">FiloDevs</SiteLink>
        <nav aria-label="Rodapé">
          <SiteLink to="/sobre-nos" aria-current={page === 'sobre-nos' ? 'page' : undefined}>Sobre nós</SiteLink>
        </nav>
        <div className="footer-caption">
          <p>Projeto Integrador · SENAI Valinhos</p>
          <small>2026 · Certificação</small>
        </div>
      </div>
    </footer>
  )
}
