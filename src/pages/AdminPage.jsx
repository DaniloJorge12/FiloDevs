import { useEffect, useRef, useState } from 'react'
import { is_admin } from '../services/account.js'
import { admin_resources, adminBody, adminRequest, adminValues } from '../services/admin.js'
import LoadingIndicator from '../components/LoadingIndicator.jsx'
import { CollectionError } from '../components/CollectionStatus.jsx'
import ActionIcon from '../components/ActionIcon.jsx'
import SiteLink from '../components/SiteLink.jsx'
import Pagination from '../components/Pagination.jsx'
import './admin.css'

const page_size = 20
const searchable = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR')

function AdminEditor({ account, resource, record, deleting, onClose, onSaved }) {
  const dialog_ref = useRef(null)
  const lock = useRef(false)
  const [values, set_values] = useState(() => adminValues(resource, record))
  const [pending, set_pending] = useState(false)
  const [error, set_error] = useState('')
  const [choices, set_choices] = useState(null)
  const [relation_error, set_relation_error] = useState(false)
  const [attempt, set_attempt] = useState(0)
  const [confirmation, set_confirmation] = useState('')
  const relations = resource.fields.filter(field => field.type === 'relation')
  const loading_relations = !deleting && relations.length > 0 && choices === null && !relation_error

  useEffect(() => {
    const dialog = dialog_ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  useEffect(() => {
    if (deleting || !resource.fields.some(field => field.type === 'relation')) return
    const controller = new AbortController()
    Promise.all(resource.fields.filter(field => field.type === 'relation').map(async field => {
      const related = admin_resources.find(item => item.endpoint === field.resource)
      return [field.name, await adminRequest(account, related, { signal: controller.signal })]
    })).then(entries => {
      if (!controller.signal.aborted) set_choices(Object.fromEntries(entries))
    }).catch(() => {
      if (!controller.signal.aborted) set_relation_error(true)
    })
    return () => controller.abort()
  }, [account, resource, deleting, attempt])

  async function submit(event) {
    event.preventDefault()
    if (lock.current || loading_relations || relation_error) return
    if (deleting && confirmation !== 'EXCLUIR') return
    try {
      const body = deleting ? undefined : adminBody(resource, values, record)
      if (!deleting && record && Object.keys(body).length === 0) { onClose(); return }
      lock.current = true
      set_pending(true)
      set_error('')
      const result = await adminRequest(account, resource, { method: deleting ? 'DELETE' : record ? 'PUT' : 'POST', id: record?.id, body })
      onSaved(result, deleting ? 'deleted' : record ? 'updated' : 'created')
    } catch (failure) {
      set_error(failure.message)
    } finally {
      lock.current = false
      set_pending(false)
    }
  }

  return (
    <dialog ref={dialog_ref} className="admin-dialog" aria-labelledby="admin-dialog-title"
      onCancel={event => { event.preventDefault(); if (!lock.current) onClose() }}
      onClick={event => { if (event.target === event.currentTarget && !lock.current) onClose() }}>
      <div className="admin-dialog-content">
        <button className="admin-dialog-close" type="button" aria-label="Fechar" disabled={pending} onClick={onClose}><ActionIcon name="close" /></button>
        <h2 id="admin-dialog-title">{deleting ? 'Excluir' : record ? 'Editar' : 'Cadastrar'} {resource.singular}</h2>
        <form className="admin-form" onSubmit={submit}>
          {deleting ? <div className="admin-delete-copy">
            <p>Excluir <strong>{record[resource.title]}</strong> permanentemente?</p>
            {resource.cascade && <p>{resource.cascade}</p>}
            <p>Esta ação não pode ser desfeita.</p>
            <label>Digite EXCLUIR para confirmar<input value={confirmation} onChange={event => set_confirmation(event.target.value)} disabled={pending} autoComplete="off" required pattern="EXCLUIR" /></label>
          </div> : resource.fields.map((field, index) => {
            const common = { id: `admin-${field.name}`, name: field.name, value: values[field.name], required: field.required || (!record && field.createRequired), disabled: pending || (field.type === 'relation' && loading_relations), autoFocus: index === 0, onChange: event => set_values(current => ({ ...current, [field.name]: event.target.value })) }
            return <label className={field.type === 'textarea' ? 'admin-field-wide' : ''} htmlFor={common.id} key={field.name}>
              <span>{field.label}{common.required && <span aria-hidden="true"> *</span>}</span>
              {field.type === 'textarea' ? <textarea {...common} rows={field.name === 'conteudoCompleto' ? 7 : 3} maxLength={field.maxLength} />
                : field.type === 'select' || field.type === 'relation' ? <select {...common}>
                  <option value="">{loading_relations ? 'Carregando opções…' : 'Selecione'}</option>
                  {field.type === 'relation'
                    ? (choices?.[field.name] ?? []).map(item => <option value={item.id} key={item.id}>{item.nome || item.titulo || `#${item.id}`}</option>)
                    : field.options.map(option => <option key={typeof option === 'string' ? option : option.value} value={typeof option === 'string' ? option : option.value}>{typeof option === 'string' ? option : option.label}</option>)}
                </select> : <input {...common} type={field.type} step={field.type === 'number' ? 1 : undefined} minLength={field.minLength} maxLength={field.maxLength} autoComplete={field.type === 'password' ? 'new-password' : 'off'} />}
              {field.type === 'password' && record && <small>Deixe em branco para manter a senha atual.</small>}
              {field.type === 'relation' && choices?.[field.name]?.length === 0 && <small>Cadastre {field.resource === 'filosofos' ? 'um filósofo' : 'uma corrente'} antes de continuar.</small>}
            </label>
          })}
          {relation_error && <div className="admin-form-error" role="alert"><p>Não foi possível carregar as opções vinculadas.</p><button className="text-link" type="button" onClick={() => { set_relation_error(false); set_attempt(value => value + 1) }}>Tentar novamente</button></div>}
          {error && <p className="admin-form-error" role="alert">{error}</p>}
          <div className="admin-form-actions">
            <button className={deleting ? 'admin-danger' : 'admin-primary'} disabled={pending || loading_relations || relation_error || (deleting && confirmation !== 'EXCLUIR')}>
              {pending ? 'Aguarde…' : deleting ? 'Excluir permanentemente' : 'Salvar'}
            </button>
            <button className="admin-secondary" type="button" autoFocus={deleting} disabled={pending} onClick={onClose}>Cancelar</button>
          </div>
        </form>
      </div>
    </dialog>
  )
}

function ResourceManager({ account, resource, onChanged }) {
  const [items, set_items] = useState(null)
  const [error, set_error] = useState(false)
  const [attempt, set_attempt] = useState(0)
  const [query, set_query] = useState('')
  const [page, set_page] = useState(1)
  const [editor, set_editor] = useState(null)
  const [notice, set_notice] = useState('')
  const focus_ref = useRef(null)
  const launch_ref = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    adminRequest(account, resource, { signal: controller.signal }).then(result => {
      if (!controller.signal.aborted) set_items(result)
    }).catch(() => { if (!controller.signal.aborted) set_error(true) })
    return () => controller.abort()
  }, [account, resource, attempt])

  function refresh() {
    set_items(null)
    set_error(false)
    set_attempt(value => value + 1)
  }

  function close_editor() {
    set_editor(null)
    window.requestAnimationFrame(() => { if (launch_ref.current?.isConnected) launch_ref.current.focus(); else focus_ref.current?.focus() })
  }

  function saved(record, operation) {
    onChanged(resource.endpoint, record, account.token)
    set_notice(operation === 'deleted' ? 'Registro excluído.' : operation === 'created' ? 'Registro cadastrado.' : 'Alterações salvas.')
    close_editor()
    refresh()
  }

  function open_editor(event, value) {
    launch_ref.current = event.currentTarget
    set_editor(value)
    set_notice('')
  }

  const terms = searchable(query).trim().split(/\s+/u).filter(Boolean)
  const filtered = (items ?? []).filter(item => terms.every(term => searchable(`${item.id} ${item[resource.title]} ${item[resource.detail] ?? ''}`).includes(term)))
  const count = Math.ceil(filtered.length / page_size)
  const current = Math.max(1, Math.min(page, count || 1))
  const shown = filtered.slice((current - 1) * page_size, current * page_size)

  return <section className="admin-content" aria-labelledby="admin-resource-title">
    <div className="admin-content-heading">
      <div><h2 id="admin-resource-title" tabIndex={-1} ref={focus_ref}>{resource.label}</h2><p>{items ? `${items.length} ${items.length === 1 ? 'registro' : 'registros'}` : ' '}</p></div>
      <button className="admin-primary" onClick={event => open_editor(event, { record: null })} type="button"><ActionIcon name="plus" /> Cadastrar</button>
    </div>
    <div className="admin-toolbar">
      <label className="admin-search"><ActionIcon name="search" /><input type="search" aria-label={`Buscar em ${resource.label}`} placeholder="Buscar registros" value={query} onChange={event => { set_query(event.target.value); set_page(1) }} /></label>
      <button className="admin-secondary" type="button" onClick={refresh} disabled={items === null && !error}>Atualizar</button>
    </div>
    {notice && <p className="admin-notice" role="status"><ActionIcon name="check" /> {notice}</p>}
    {error ? <CollectionError name={resource.label.toLocaleLowerCase('pt-BR')} onRetry={refresh} /> : items === null ? <LoadingIndicator label={`Carregando ${resource.label}`} /> : <>
      {shown.length === 0 ? <p className="admin-empty">{query ? 'Nenhum registro corresponde à busca.' : 'Nenhum registro cadastrado.'}</p> : <ul className="admin-records">
        {shown.map(item => <li key={item.id}>
          <span className="admin-record-id">#{item.id}</span>
          <div className="admin-record-copy"><h3>{item[resource.title]}</h3>{item[resource.detail] && <p>{item[resource.detail]}</p>}</div>
          <div className="admin-record-actions">
            <button className="admin-icon-button" type="button" aria-label={`Editar ${item[resource.title]}`} onClick={event => open_editor(event, { record: item })}><ActionIcon name="edit" /></button>
            <button className="admin-icon-button admin-icon-danger" type="button" aria-label={`Excluir ${item[resource.title]}`} disabled={resource.endpoint === 'usuarios' && String(item.id) === String(account.usuario.id)} title={resource.endpoint === 'usuarios' && String(item.id) === String(account.usuario.id) ? 'Use Minha conta para excluir a própria conta.' : 'Excluir registro'} onClick={event => open_editor(event, { record: item, deleting: true })}><ActionIcon name="trash" /></button>
          </div>
        </li>)}
      </ul>}
      <Pagination page={current} count={count} onChange={value => { set_page(value); focus_ref.current?.focus() }} label={`Paginação de ${resource.label}`} />
    </>}
    {editor && <AdminEditor account={account} resource={resource} record={editor.record} deleting={editor.deleting} onClose={close_editor} onSaved={saved} />}
  </section>
}

export default function AdminPage({ account, onChanged }) {
  const [endpoint, set_endpoint] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get('area')
    return admin_resources.some(item => item.endpoint === requested) ? requested : 'noticias'
  })
  if (!is_admin(account)) return <main className="container editorial-page admin-denied"><h1>Acesso restrito</h1><p>Esta área está disponível apenas para administradores.</p><SiteLink className="text-link" to={account ? '/conta' : '/login'}>{account ? 'Voltar à minha conta' : 'Entrar na minha conta'}</SiteLink></main>
  const resource = admin_resources.find(item => item.endpoint === endpoint)
  return <main className="container admin-page">
    <h1 className="sr-only">Painel administrativo</h1>
    <nav className="admin-sections" aria-label="Áreas administrativas">
      {admin_resources.map(item => <button key={item.endpoint} type="button" aria-current={endpoint === item.endpoint ? 'page' : undefined} onClick={() => set_endpoint(item.endpoint)}>{item.label}<ActionIcon name="next" /></button>)}
    </nav>
    <ResourceManager key={`${account.token}:${endpoint}`} account={account} resource={resource} onChanged={onChanged} />
  </main>
}
