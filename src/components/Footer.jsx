import SiteLink from './SiteLink.jsx'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <SiteLink className="brand" to="/inicio">FiloDevs</SiteLink>
        <div className="footer-caption">
          <p>Projeto Integrador · SENAI Valinhos</p>
          <small>2026 · Certificação</small>
        </div>
      </div>
    </footer>
  )
}
