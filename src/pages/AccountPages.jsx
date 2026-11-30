import LoadingIndicator from '../components/LoadingIndicator.jsx'
import { CollectionError } from '../components/CollectionStatus.jsx'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import SiteLink from '../components/SiteLink.jsx'
import ActionIcon from '../components/ActionIcon.jsx'
import { profile_request, account_request } from '../services/account.js'

function AccountForm({ register, onSuccess, onClose }) {
  const [pending, set_pending] = useState(false)
  const [error, set_error] = useState('')
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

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
      if (mounted.current) onSuccess(result)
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

export function AccountPage({ account, onChange, onLogin, onDelete, gif }) {
  return (
    <main className="container editorial-page account-page">
      <div className="account-surface">
        <h1>Minha conta</h1>
        {account?.usuario
          ? <AccountProfile key={account.token} account={account} onChange={onChange} onDelete={onDelete} gif={gif} />
          : <button type="button" className="account-primary" onClick={onLogin}>Entrar</button>}
      </div>
    </main>
  )
}

function AccountProfile({ account, onChange, onDelete, gif }) {
  const user = account.usuario
  const { token } = account
  const [initial_account] = useState(account)
  const [editing, set_editing] = useState(false)
  const [loaded, set_loaded] = useState(false)
  const [load_error, set_load_error] = useState(false)
  const [attempt, set_attempt] = useState(0)
  const [pending, set_pending] = useState(false)
  const [error, set_error] = useState('')
  const submitting = useRef(false)

  useEffect(() => {
    let active = true
    profile_request(initial_account).then(result => {
      if (!active) return
      onChange({ token, usuario: result.data }, token, initial_account)
      set_loaded(true)
    }).catch(failure => {
      if (!active) return
      if ([401, 404].includes(failure.status)) onChange(null, token)
      else set_load_error(true)
    })
    return () => { active = false }
  }, [attempt, initial_account, onChange, token])

  async function save(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    fields.nome = fields.nome.trim()
    fields.email = fields.email.trim()
    if (!fields.nome) return set_error('Informe seu nome.')
    await change('PUT', fields)
  }

  async function change(method, fields) {
    if (submitting.current) return
    submitting.current = true
    set_pending(true)
    set_error('')
    try {
      const result = await profile_request(account, method, fields)
      if (method === 'DELETE') {
        onDelete(account.token)
      } else {
        onChange({ ...account, usuario: result.data }, account.token)
        set_editing(false)
      }
    } catch (failure) {
      if (failure.status === 401) onChange(null, account.token)
      else set_error(failure.message)
    } finally {
      submitting.current = false
      set_pending(false)
    }
  }

  return (
    <>
      {editing ? (
        <form className="account-form" onSubmit={save}>
          <label>Nome<input name="nome" defaultValue={user.nome} autoComplete="name" required maxLength={100} disabled={pending} /></label>
          <label>E-mail<input name="email" type="email" defaultValue={user.email} autoComplete="email" required maxLength={254} disabled={pending} /></label>
          <button className="account-primary" disabled={pending}>Salvar alterações</button>
          <button className="text-link" type="button" disabled={pending} onClick={() => {
            set_error('')
            set_editing(false)
          }}>Cancelar</button>
        </form>
      ) : (
        <>
          <dl className="account-profile">
            <div><dt>Nome</dt><dd>{user.nome}</dd></div>
            <div><dt>E-mail</dt><dd>{user.email}</dd></div>
          </dl>
          <button className="account-primary" type="button" disabled={!loaded || pending} onClick={() => {
            set_error('')
            set_editing(true)
          }}>Editar dados</button>
          <button className="text-link" type="button" disabled={pending} onClick={() => onChange(null, account.token)}>Sair</button>
          <button className="text-link" type="button" disabled={!loaded || pending} onClick={() => {
            if (window.confirm('Excluir sua conta? Esta ação é permanente.')) change('DELETE')
          }}>Excluir conta</button>
        </>
      )}
      {(!loaded && !load_error || pending) && <LoadingIndicator gif={gif} label={pending ? 'Aguarde…' : 'Carregando sua conta…'} />}
      {load_error && <CollectionError name="os dados da conta" onRetry={() => {
        set_load_error(false)
        set_attempt(current => current + 1)
      }} />}
      {error && <p className="account-error" role="alert">{error}</p>}
    </>
  )
}
