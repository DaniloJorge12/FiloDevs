import SiteLink from './SiteLink.jsx'
import MajuAssistant from './MajuAssistant.jsx'
import SiteLinks from './SiteLinks.jsx'
import logo from '../assets/logo.webp'

export default function Header({ page, account, onLogin: on_login }) {
  return (
    <div className="header-area">
      <header className="site-header">
        <div className="container header-inner">
          <SiteLink className="brand header-brand" to="/inicio">
            <img src={logo} alt="" width="40" height="40" />
            <span>FiloDevs</span>
          </SiteLink>
          <SiteLinks page={['filosofos', 'biblioteca', 'noticias', 'debate', 'simulado', 'aulas'].includes(page) ? 'explorar' : page} label="Menu principal">
            {account
              ? <SiteLink to="/conta" aria-current={page === 'conta' ? 'page' : undefined}>Minha conta</SiteLink>
              : <button type="button" className="header-login" aria-haspopup="dialog" onClick={on_login}>Entrar</button>}
          </SiteLinks>
          <MajuAssistant />
        </div>
      </header>
    </div>
  )
}
