import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import SiteLink from '../components/SiteLink.jsx'
import study_image from '../assets/aprendizado.webp'
import './auth.css'
import './account.css'
import ActionIcon from '../components/ActionIcon.jsx'
import { profile_request, account_request, is_admin } from '../services/account.js'
import { openProfilePhrase } from '../services/profilePhrase.js'

function AccountActionDialog({ action, user, pending, error, closing, anchor, trigger, onSave, onConfirm, onClose, onClosed }) {
  const dialog_ref = useRef(null)
  const is_edit = action === 'nome' || action === 'email'
  const title = action === 'nome' ? 'Editar nome' : action === 'email' ? 'Editar e-mail' : action === 'logout' ? 'Sair da conta?' : 'Excluir sua conta?'

  useLayoutEffect(() => {
    const dialog = dialog_ref.current
    dialog.showModal()
    function position() {
      const area = anchor.current.getBoundingClientRect()
      const button = trigger.current[action]?.getBoundingClientRect()
      const width = Math.min(Math.max(area.width, 400), window.innerWidth - 32)
      const left = Math.max(16, Math.min(area.right - width, window.innerWidth - width - 16))
      dialog.style.width = `${width}px`
      dialog.style.minHeight = `${Math.min(area.height, window.innerHeight - 32)}px`
      const height = dialog.getBoundingClientRect().height
      const top = Math.max(16, Math.min(area.top, window.innerHeight - height - 16))
      const start = Math.max(0, Math.min((button?.top ?? top) - top, height - 44))
      dialog.style.left = `${left}px`
      dialog.style.top = `${top}px`
      dialog.style.setProperty('--panel-start-top', `${start}px`)
      dialog.style.setProperty('--panel-start-bottom', `${Math.max(0, height - start - (button?.height ?? 44))}px`)
    }
    position()
    const observer = new ResizeObserver(position)
    observer.observe(dialog)
    window.addEventListener('resize', position)
    return () => { observer.disconnect(); window.removeEventListener('resize', position); dialog.close() }
  }, [action, anchor, trigger])

  return (
    <dialog ref={dialog_ref} className="account-action-dialog" aria-labelledby="account-action-title"
      data-closing={closing ? '' : undefined}
      onAnimationEnd={event => { if (event.target === event.currentTarget && event.animationName === 'account-panel-close') onClosed() }}
      onCancel={event => { event.preventDefault(); if (!pending && !closing) onClose() }}
      onClick={event => { if (event.target === event.currentTarget && !pending && !closing) onClose() }}>
      <div className="account-action-content" inert={closing}>
        <button className="account-popup-close" type="button" aria-label="Fechar" disabled={pending} onClick={onClose}><ActionIcon name="close" /></button>
        <h2 id="account-action-title">{title}</h2>
        {is_edit ? <form className="account-form account-details-form" onSubmit={onSave}>
          <label>{action === 'nome' ? 'Nome' : 'E-mail'}
            <input name={action} type={action === 'email' ? 'email' : 'text'} defaultValue={user[action]}
              autoComplete={action === 'nome' ? 'name' : 'email'} autoFocus required maxLength={action === 'nome' ? 100 : 254} disabled={pending} />
          </label>
          {error && <p className="account-error" role="alert">{error}</p>}
          <div className="account-form-actions">
            <button className="account-primary" disabled={pending}>{pending ? 'Salvando…' : 'Salvar'}</button>
            <button className="account-cancel-button" type="button" disabled={pending} onClick={onClose}>Cancelar</button>
          </div>
        </form> : <>
          <p className="account-action-description">{action === 'logout'
            ? 'Você precisará entrar novamente para acessar sua conta.'
            : 'Sua conta será excluída permanentemente. Esta ação não pode ser desfeita.'}</p>
          {error && <p className="account-error" role="alert">{error}</p>}
          <div className="account-form-actions">
            <button className={action === 'delete' ? 'account-confirm-delete' : 'account-primary'} type="button" disabled={pending} onClick={onConfirm}>
              {pending ? 'Excluindo…' : action === 'delete' ? 'Excluir minha conta' : 'Sim, sair da conta'}
            </button>
            <button className="account-cancel-button" type="button" autoFocus disabled={pending} onClick={onClose}>Cancelar</button>
          </div>
        </>}
      </div>
    </dialog>
  )
}

function AccountDeleteConfirmation({ pending, error, closing, onConfirm, onClose, onClosed }) {
  const dialog_ref = useRef(null)
  useEffect(() => {
    const dialog = dialog_ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={dialog_ref} className="account-delete-confirmation" data-closing={closing ? '' : undefined}
      aria-labelledby="account-delete-final-title" aria-describedby="account-delete-final-description"
      onCancel={event => { event.preventDefault(); if (!pending && !closing) onClose() }}
      onClick={event => { if (event.target === event.currentTarget && !pending && !closing) onClose() }}
      onAnimationEnd={event => { if (event.target === event.currentTarget && event.animationName === 'account-delete-close') onClosed() }}>
      <div className="account-action-content" inert={closing}>
        <button className="account-popup-close" type="button" aria-label="Fechar confirmação" disabled={pending} onClick={onClose}><ActionIcon name="close" /></button>
        <h2 id="account-delete-final-title">Excluir permanentemente?</h2>
        <p id="account-delete-final-description" className="account-action-description">Esta é a confirmação final. Sua conta será excluída permanentemente e não poderá ser recuperada.</p>
        <p className="account-delete-warning">Tem certeza de que deseja continuar?</p>
        {error && <p className="account-error" role="alert">{error}</p>}
        <div className="account-form-actions">
          <button className="account-cancel-button" type="button" autoFocus disabled={pending} onClick={onClose}>Manter minha conta</button>
          <button className="account-confirm-delete" type="button" disabled={pending} onClick={onConfirm}>{pending ? 'Excluindo…' : 'Sim, excluir permanentemente'}</button>
        </div>
      </div>
    </dialog>
  )
}

function AccountForm({ register, onSuccess }) {
  const [created, set_created] = useState(false)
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
      if (register) {
        await account_request('', fields)
        if (!mounted.current) return
        set_created(true)
      }
      const result = await account_request('/login', { email: fields.email, senha: fields.senha })
      if (mounted.current) onSuccess(result, register)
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
      <button className="account-primary" disabled={pending || created}>{pending ? 'Aguarde…' : register ? 'Criar conta' : 'Entrar'}</button>
      {created && !pending && error && <SiteLink className="text-link" to="/login">Conta criada. Entre com sua senha.</SiteLink>}
    </form>
  )
}

export function AuthPage({ register, gif, onAuthenticated, onWelcome, onFinish }) {
  const [name, set_name] = useState('')
  const [show_message, set_show_message] = useState(false)
  const [show_gif, set_show_gif] = useState(false)
  const [gif_loaded, set_gif_loaded] = useState(false)

  useEffect(() => {
    if (!name) return
    const announce = window.setTimeout(() => set_show_message(true), 420)
    const play = window.setTimeout(() => set_show_gif(true), 1120)
    return () => {
      window.clearTimeout(announce)
      window.clearTimeout(play)
    }
  }, [name])

  useEffect(() => {
    if (!show_gif) return
    const timer = window.setTimeout(onFinish, gif_loaded ? 1800 : 5000)
    return () => window.clearTimeout(timer)
  }, [show_gif, gif_loaded, onFinish])

  function authenticated(result, just_registered) {
    onAuthenticated({ token: result.token, usuario: result.usuario })
    if (just_registered) {
      onWelcome(true)
      set_name(result.usuario.nome)
    } else onFinish()
  }

  return (
    <main className="auth-page" data-celebrating={name ? '' : undefined}>
      <div className="auth-image" inert={Boolean(name)}>
        <img src={study_image} alt="Dois estudantes lendo juntos" />
      </div>
      <div className="auth-panel" inert={Boolean(name)}>
        <div className="auth-form-wrap" key={String(register)}>
          <h1>{register ? 'Crie sua conta' : 'Entre no FiloDevs'}</h1>
          <AccountForm register={register} onSuccess={authenticated} />
          <p className="auth-switch">
            {register ? 'Já tem uma conta?' : 'Chegou agora?'}{' '}
            <SiteLink to={register ? '/login' : '/cadastro'}>{register ? 'Entrar' : 'Criar conta'}</SiteLink>
          </p>
        </div>
      </div>
      {show_message && (
        <div className="auth-welcome" data-playing={show_gif ? '' : undefined} role="status">
          <h1>Bem-vindo(a), {name}!</h1>
          {show_gif && <img src={gif} alt="" onLoad={() => set_gif_loaded(true)} onError={() => set_gif_loaded(true)} />}
        </div>
      )}
    </main>
  )
}

export function AccountPage({ account, onChange, onDelete, onPhraseSave }) {
  return (
    <main className="container editorial-page account-page">
      <h1 className="sr-only">Minha conta</h1>
      <div className="account-dashboard">
        {account?.usuario
          ? <AccountProfile key={account.token} account={account} onChange={onChange} onDelete={onDelete} onPhraseSave={onPhraseSave} />
          : <section className="account-panel account-signed-out">
            <span className="account-monogram" aria-hidden="true"><ActionIcon name="book" /></span>
            <h2>Acesse sua conta</h2>
            <p>Entre para acessar e gerenciar sua conta no FiloDevs.</p>
            <SiteLink className="account-primary" to="/login">Entrar na minha conta <ActionIcon /></SiteLink>
            <SiteLink className="text-link" to="/cadastro">Criar uma conta</SiteLink>
          </section>}
      </div>
    </main>
  )
}

function AccountProfile({ account, onChange, onDelete, onPhraseSave }) {
  const user = account.usuario
  const [editing, set_editing] = useState(null)
  const [closing, set_closing] = useState(false)
  const [confirm_delete, set_confirm_delete] = useState(false)
  const [final_closing, set_final_closing] = useState(false)
  const [pending, set_pending] = useState(false)
  const [error, set_error] = useState('')
  const [saved, set_saved] = useState(false)
  const [phrase_removing, set_phrase_removing] = useState(false)
  const [phrase_error, set_phrase_error] = useState('')
  const phrase_lock = useRef(false)
  const submitting = useRef(false)
  const edit_refs = useRef({})
  const options_ref = useRef(null)
  const after_close = useRef(null)
  const initials = (user.nome || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toLocaleUpperCase('pt-BR') || 'F'

  function finish_editing() {
    const field = editing
    const callback = after_close.current
    after_close.current = null
    set_editing(null)
    set_closing(false)
    set_confirm_delete(false)
    set_final_closing(false)
    if (callback) callback()
    else window.requestAnimationFrame(() => edit_refs.current[field]?.focus())
  }

  function start_editing(field) {
    set_error('')
    set_saved(false)
    set_closing(false)
    after_close.current = null
    set_editing(editing === field ? null : field)
  }

  async function save(event) {
    event.preventDefault()
    const fields = { nome: user.nome, email: user.email, ...Object.fromEntries(new FormData(event.currentTarget)) }
    fields.nome = fields.nome.trim()
    fields.email = fields.email.trim()
    if (!fields.nome) return set_error('Informe seu nome.')
    await change('PUT', fields)
  }

  async function remove_phrase() {
    if (phrase_lock.current) return
    phrase_lock.current = true
    set_phrase_removing(true)
    set_phrase_error('')
    try {
      await onPhraseSave(null, account.token)
    } catch (failure) {
      set_phrase_error(failure.message || 'Não foi possível remover sua frase.')
    } finally {
      phrase_lock.current = false
      set_phrase_removing(false)
    }
  }

  async function change(method, fields) {
    if (submitting.current) return
    submitting.current = true
    set_pending(true)
    set_error('')
    set_saved(false)
    try {
      const result = await profile_request(account, method, fields)
      if (method === 'DELETE') {
        after_close.current = () => onDelete(account.token)
        set_final_closing(true)
      } else {
        onChange({ ...account, usuario: result.data }, account.token)
        set_saved(true)
        set_closing(true)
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
      <aside className="account-summary">
        <div className="account-monogram" aria-hidden="true">{initials}</div>
        <h2>{user.nome}</h2>
        <p className="account-summary-email">{user.email}</p>
        {user.frase ? <blockquote className="account-phrase">
          <p>{user.frase}</p>
          <button className="account-phrase-remove" type="button" aria-label="Remover frase do perfil" title="Remover frase" disabled={phrase_removing} onClick={remove_phrase}>
            <ActionIcon name="close" />
          </button>
          {phrase_removing && <span role="status">Removendo…</span>}
        </blockquote> : <button className="account-create-phrase" type="button" onClick={openProfilePhrase} disabled={pending || phrase_removing} aria-haspopup="dialog">
          <ActionIcon name="sparkles" /> Criar frase com Maju
        </button>}
        {phrase_error && <p className="account-error account-phrase-error" role="alert">{phrase_error}</p>}
      </aside>

      <section className="account-main" ref={options_ref} aria-labelledby="account-options-title" aria-busy={pending}>
          <h2 id="account-options-title">Opções da conta</h2>
          {is_admin(account) && <SiteLink className="account-setting" to="/admin"><ActionIcon name="settings" /><span>Painel administrativo</span><ActionIcon name="next" /></SiteLink>}
          {['nome', 'email'].map(field => (
              <div className="account-setting-group" key={field}>
                <button className="account-setting" type="button" ref={element => { edit_refs.current[field] = element }}
                  aria-haspopup="dialog" disabled={pending} onClick={() => start_editing(field)}>
                  <ActionIcon name={field === 'nome' ? 'user' : 'mail'} />
                  <span>{field === 'nome' ? 'Editar nome' : 'Editar e-mail'}</span>
                  <ActionIcon name="next" />
                </button>
              </div>
            ))}
          <button className="account-setting account-logout-button" type="button" ref={element => { edit_refs.current.logout = element }} aria-haspopup="dialog" disabled={pending} onClick={() => start_editing('logout')}>
            <ActionIcon name="logout" /><span>Sair da conta</span><ActionIcon name="next" />
          </button>
          <button className="account-setting account-delete-button" type="button" ref={element => { edit_refs.current.delete = element }} aria-haspopup="dialog" disabled={pending} onClick={() => start_editing('delete')}>
            <ActionIcon name="trash" /><span>Excluir conta<small>Esta ação não pode ser desfeita.</small></span><ActionIcon name="next" />
          </button>
          {saved && <p className="account-saved" role="status"><ActionIcon name="check" /> Seus dados foram atualizados.</p>}
          {!editing && error && <p className="account-error" role="alert">{error}</p>}
      </section>
      {editing && <AccountActionDialog key={editing} action={editing} user={user} pending={pending} error={confirm_delete ? '' : error} onSave={save}
        closing={closing} anchor={options_ref} trigger={edit_refs}
        onClose={() => { set_error(''); set_closing(true) }} onClosed={finish_editing}
        onConfirm={() => {
          if (editing === 'logout') {
            after_close.current = () => onChange(null, account.token)
            set_closing(true)
          } else {
            set_error('')
            set_confirm_delete(true)
          }
        }} />}
      {confirm_delete && <AccountDeleteConfirmation pending={pending} error={error} closing={final_closing}
        onConfirm={() => change('DELETE')} onClose={() => set_final_closing(true)}
        onClosed={() => {
          set_confirm_delete(false)
          set_final_closing(false)
          set_error('')
          if (after_close.current) set_closing(true)
        }} />}
    </>
  )
}
