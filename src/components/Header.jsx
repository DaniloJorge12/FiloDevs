import SiteLink from './SiteLink.jsx'
import MajuAssistant from './MajuAssistant.jsx'
import SiteLinks from './SiteLinks.jsx'
import logo from '../assets/logo.webp'

export default function Header({ page }) {
  return (
    <div className="header-area">
      <header className="site-header">
        <div className="container header-inner">
          <SiteLink className="brand header-brand" to="/inicio">
            <img src={logo} alt="" width="40" height="40" />
            <span>FiloDevs</span>
          </SiteLink>
          <SiteLinks page={['filosofos', 'biblioteca'].includes(page) ? 'explorar' : page} label="Menu principal" />
          <MajuAssistant />
        </div>
      </header>
    </div>
  )
}
