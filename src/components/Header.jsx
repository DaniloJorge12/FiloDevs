import SiteLink from './SiteLink.jsx'
import MajuAssistant from './MajuAssistant.jsx'
import SiteLinks from './SiteLinks.jsx'
import logo from '../assets/logo.webp'

export default function Header({ page, account, welcoming }) {
  return (
    <div className="header-area" data-welcoming={welcoming ? '' : undefined} inert={welcoming}>
      <header className="site-header">
        <div className="container header-inner">
          <SiteLink className="brand header-brand" to="/inicio">
            <img src={logo} alt="" width="40" height="40" />
            <span>FiloDevs</span>
          </SiteLink>
          <SiteLinks page={['filosofos', 'biblioteca', 'noticias', 'debate', 'simulado', 'aulas'].includes(page) ? 'explorar' : page} label="Menu principal">
            <SiteLink className="header-account" to={account ? '/conta' : '/login'}
              aria-current={page === 'conta' || page === 'login' || page === 'cadastro' ? 'page' : undefined}>
              <span>Conta</span>
              {account?.usuario?.nome && <span aria-hidden="true">{account.usuario.nome}</span>}
            </SiteLink>
          </SiteLinks>
          <MajuAssistant />
        </div>
      </header>
    </div>
  )
}
