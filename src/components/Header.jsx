import SiteLink from './SiteLink.jsx'
import MajuAssistant from './MajuAssistant.jsx'
import SiteLinks from './SiteLinks.jsx'
import logo from '../assets/logo.webp'
import { is_admin } from '../services/account.js'

const section_titles = {
  conta: 'Minha conta',
  explorar: 'Explorar',
  'carreiras-estagios': 'Carreiras e Estágios',
  'sobre-nos': 'Sobre nós',
  filosofos: 'Filósofos',
  biblioteca: 'Biblioteca',
  noticias: 'Notícias',
  admin: 'Administração',
  simulado: 'Simulados',
  aulas: 'Aulas',
}

export default function Header({ page, account, welcoming, onPhraseSave }) {
  return (
    <div className="header-area" data-welcoming={welcoming ? '' : undefined} inert={welcoming}>
      <header className="site-header">
        <div className="container header-inner">
          <div className="header-identity">
            <SiteLink className="brand header-brand" to="/inicio">
              <img src={logo} alt="" width="40" height="40" />
              <span>FiloDevs</span>
            </SiteLink>
            {section_titles[page] && (
              <span className="header-section-title" key={page}>{section_titles[page]}</span>
            )}
          </div>
          <SiteLinks page={['filosofos', 'biblioteca', 'noticias', 'simulado', 'aulas', 'carreiras-estagios'].includes(page) ? 'explorar' : page} label="Menu principal">
            {is_admin(account) && <SiteLink to="/admin" aria-current={page === 'admin' ? 'page' : undefined}>Admin</SiteLink>}
            <SiteLink className="header-account" to={account ? '/conta' : '/login'}
              aria-current={page === 'conta' || page === 'login' || page === 'cadastro' ? 'page' : undefined}>
              <span>Conta</span>
              {account?.usuario?.nome && <span aria-hidden="true">{account.usuario.nome}</span>}
            </SiteLink>
          </SiteLinks>
          <MajuAssistant account={account} onPhraseSave={onPhraseSave} />
        </div>
      </header>
    </div>
  )
}
