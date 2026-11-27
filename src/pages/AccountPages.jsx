import { useLayoutEffect, useRef, useState } from 'react'
import SiteLink from '../components/SiteLink.jsx'
import ActionIcon from '../components/ActionIcon.jsx'
import { account_request } from '../services/account.js'

function AccountForm({ register, onSuccess, onClose }) {
  const [pending, set_pending] = useState(false)
  const [error, set_error] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    fields.email = fields.email.trim()
    if (register) {
      fields.nome = fields.nome.trim()
      if (!fields.nome) return set_error('Informe seu nome.')
    }
    set_pending(true)
    set_error('')
    try {
      const result = await account_request(register ? '' : '/login', fields)
      onSuccess(result)
    } catch (failure) {
      set_error(failure.message)
    } finally {
      set_pending(false)
    }
  }

  return (
    <form className="account-form" onSubmit={submit}>
      {register && <label>Nome<input name="nome" required autoComplete="name" maxLength={100} /></label>}
      <label>E-mail<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Senha<input name="senha" type="password" autoComplete={register ? 'new-password' : 'current-password'} required minLength={register ? 8 : undefined} maxLength={register ? 72 : undefined} /></label>
      {error && <p className="account-error" role="alert">{error}</p>}
      <button className="account-primary" disabled={pending}>{pending ? 'Aguarde…' : register ? 'Criar conta' : 'Entrar'}</button>
      {!register && <SiteLink className="text-link" to="/cadastro" onClick={onClose}>Criar conta <ActionIcon /></SiteLink>}
    </form>
  )
}

export function LoginDialog({ onClose, onLogin }) {
  const dialog_ref = useRef(null)
  useLayoutEffect(() => {
    const dialog = dialog_ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog className="account-dialog" ref={dialog_ref} aria-labelledby="login-title" onCancel={event => {
      event.preventDefault()
      onClose()
    }} onClick={event => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <div className="account-surface">
        <button type="button" className="account-close" aria-label="Fechar login" onClick={onClose}><ActionIcon name="close" /></button>
        <h2 id="login-title">Entrar no FiloDevs</h2>
        <AccountForm onSuccess={onLogin} onClose={onClose} />
      </div>
    </dialog>
  )
}

export function RegisterPage({ onLogin }) {
  const [created, set_created] = useState(false)
  return (
    <main className="container editorial-page account-page">
      <div className="account-surface">
        {created ? (
          <div className="account-success" role="status">
            <span aria-hidden="true">✦</span>
            <h1>Conta criada!</h1>
            <button type="button" className="account-primary" onClick={onLogin}>Entrar na conta</button>
          </div>
        ) : (
          <>
            <h1>Criar conta</h1>
            <AccountForm register onSuccess={() => set_created(true)} />
            <button type="button" className="text-link" onClick={onLogin}>Já tenho conta</button>
          </>
        )}
      </div>
    </main>
  )
}

export function AccountPage({ account, onChange, onLogin }) {
  const user = account?.usuario

  return (
    <main className="container editorial-page account-page">
      <div className="account-surface">
        <h1>Minha conta</h1>
        {user ? (
          <>
            <dl className="account-profile">
              <div><dt>Nome</dt><dd>{user.nome}</dd></div>
              <div><dt>E-mail</dt><dd>{user.email}</dd></div>
            </dl>
            <button className="text-link" type="button" onClick={() => onChange(null)}>Sair</button>
          </>
        ) : <button type="button" className="account-primary" onClick={onLogin}>Entrar</button>}
      </div>
    </main>
  )
}
