import SiteLink from './SiteLink.jsx'
import MajuAssistant from './MajuAssistant.jsx'
import SiteLinks from './SiteLinks.jsx'
import { useEffect, useState } from 'react'
import logo from '../../logo-filodevs.png'

export default function Header({ page }) {
  const [scrolled, set_scrolled] = useState(false)
  const [hovered, set_hovered] = useState(false)

  useEffect(() => {
    const update_scroll = () => set_scrolled(window.scrollY > 24)
    update_scroll()
    window.addEventListener('scroll', update_scroll, { passive: true })
    return () => window.removeEventListener('scroll', update_scroll)
  }, [])

  return (
    <div
      className={`header-area${page !== 'aulas' && scrolled && !hovered ? ' header-retracted' : ''}`}
      onPointerEnter={() => set_hovered(true)}
      onPointerLeave={() => set_hovered(false)}
    >
      <header className="site-header">
        <div className="container header-inner">
          <SiteLink className="brand header-brand" to="/inicio">
            <img src={logo} alt="" width="40" height="40" />
            <span>FiloDevs</span>
          </SiteLink>
          <SiteLinks page={page} label="Menu principal" />
          <MajuAssistant />
        </div>
      </header>
    </div>
  )
}
