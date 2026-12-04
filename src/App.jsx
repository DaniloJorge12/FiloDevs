import { AccountPage, AuthPage } from './pages/AccountPages.jsx'
import { account_expiry, save_account, saved_account, save_profile_phrase } from './services/account.js'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import StudySections from './components/StudySections.jsx'
import NewsSection from './components/NewsSection.jsx'
import Footer from './components/Footer.jsx'
import LoadingScreen from './components/LoadingScreen.jsx'
import ArticlePage from './pages/ArticlePage.jsx'
import NewsPage from './pages/NewsPage.jsx'
import LibraryPage from './pages/LibraryPage.jsx'
import CareersPage from './pages/CareersPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import ExplorePage from './pages/ExplorePage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import QuizPage from './pages/QuizPage.jsx'
import LessonsPage from './pages/LessonsPage.jsx'
import PhilosophersPage from './pages/PhilosophersPage.jsx'
import { getCurrentPath, newsPath, siteUrl } from './services/navigation.js'
import { getNews, invalidateContent } from './services/content.js'
import { preloadCatalogImages } from './services/preload.js'

const page_titles = {
  conta: 'Minha conta',
  cadastro: 'Criar conta',
  login: 'Entrar',
  noticias: 'Notícias',
  biblioteca: 'Biblioteca',
  explorar: 'Explorar',
  'carreiras-estagios': 'Carreiras e Estágios',
  'sobre-nos': 'Sobre nós',
  aulas: 'Aulas',
  admin: 'Administração',
  simulado: 'Simulado',
  filosofos: 'Filósofos',
}

const page_order = ['inicio', 'explorar', 'noticias', 'biblioteca', 'filosofos', 'simulado', 'aulas', 'carreiras-estagios', 'admin', 'sobre-nos']
const loading_gif = `${import.meta.env.BASE_URL}logo-loading.gif`

function page_index(path) {
  return Math.max(0, page_order.indexOf(path.split('?')[0].split('/')[1]))
}

export default function App() {
  const [minimum_elapsed, set_minimum_elapsed] = useState(false)
  const [assets_ready, set_assets_ready] = useState(false)
  const [content_revision, set_content_revision] = useState(0)
  const [news, set_news] = useState(undefined)
  const [news_attempt, set_news_attempt] = useState(0)
  const [path, set_path] = useState(getCurrentPath)
  const current_path = useRef(path)
  const [transition, set_transition] = useState(null)
  const [account, set_account] = useState(saved_account)
  const [welcoming, set_welcoming] = useState(false)

  const account_ref = useRef(account)
  const change_account = useCallback((value, expected_token, expected_account) => {
    if (expected_token && account_ref.current?.token !== expected_token) return false
    if (expected_account && account_ref.current !== expected_account) return false
    if (value && account_expiry(value.token) <= Date.now()) value = null
    account_ref.current = value
    save_account(value)
    set_account(value)
    return true
  }, [])

  const token = account?.token
  const save_phrase = useCallback(async (phrase, expected_token) => {
    const current = account_ref.current
    if (!current || current.token !== expected_token) throw new Error('Entre novamente para alterar sua frase.')
    const result = await save_profile_phrase(current, phrase)
    const latest = account_ref.current
    if (!latest || latest.token !== expected_token) throw new Error('Sua sessão mudou. Entre novamente.')
    change_account({ ...latest, usuario: { ...latest.usuario, frase: result.usuario.frase } }, expected_token)
  }, [change_account])
  useEffect(() => {
    if (!token) return
    const timer = window.setTimeout(() => change_account(null, token), Math.max(0, account_expiry(token) - Date.now()))
    return () => window.clearTimeout(timer)
  }, [token, change_account])

  function delete_account(deleted_token) {
    if (!change_account(null, deleted_token)) return
    window.history.replaceState(null, '', siteUrl('/inicio'))
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const [route, subject_id] = path.split('?')[0].slice(1).split('/')
  const page = Object.hasOwn(page_titles, route) ? route : 'inicio'
  const auth_page = page === 'login' || page === 'cadastro'
  const finish_auth = useCallback(() => {
    window.history.replaceState(null, '', siteUrl('/inicio'))
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, [])
  const article_route = page === 'noticias' && Boolean(subject_id)
  const article = article_route ? news?.articles.find((item) => newsPath(item) === path.split('?')[0]) : undefined
  const loading = !minimum_elapsed || !assets_ready

  useEffect(() => {
    let timer

    function update_path() {
      const next = getCurrentPath()
      const current = current_path.current
      window.clearTimeout(timer)

      if (next === current) {
        set_transition(null)
        return
      }

      if (/^\/(login|cadastro)$/.test(next) && /^\/(login|cadastro)$/.test(current)) {
        current_path.current = next
        set_path(next)
        set_transition(null)
        return
      }

      const direction =
        page_index(next) < page_index(current) || (next === '/biblioteca' && current.startsWith('/biblioteca/'))
          ? -1
          : 1

      function show_page() {
        current_path.current = next
        set_path(next)
        set_welcoming(false)
        set_transition({ direction, phase: 'enter' })
        timer = window.setTimeout(() => set_transition(null), 350)
      }

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        show_page()
      } else {
        set_transition({ direction, phase: 'exit' })
        timer = window.setTimeout(show_page, 245)
      }
    }

    function follow_link(event) {
      const link = event.target.closest?.('a[data-site-link]')
      if (
        !link ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return

      event.preventDefault()
      if (link.pathname !== window.location.pathname || link.search !== window.location.search) {
        window.history.pushState(null, '', link.href)
        update_path()
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
    }

    window.addEventListener('popstate', update_path)
    document.addEventListener('click', follow_link)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('popstate', update_path)
      document.removeEventListener('click', follow_link)
    }
  }, [])

  useEffect(() => {
    let active = true

    preloadCatalogImages().then(() => {
      if (active) set_assets_ready(true)
    })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    getNews().then(
      (result) => {
        if (!active) return
        set_news(result)
      },
      () => {
        if (!active) return
        set_news(null)
      },
    )
    return () => {
      active = false
    }
  }, [news_attempt])

  function retry_news() {
    set_news(undefined)
    set_news_attempt((attempt) => attempt + 1)
  }

  function admin_changed(endpoint, record, expected_token) {
    invalidateContent()
    set_content_revision(value => value + 1)
    if (endpoint === 'noticias') retry_news()
    const current = account_ref.current
    if (endpoint === 'usuarios' && current?.token === expected_token && String(record?.id) === String(current.usuario.id)) {
      change_account({ ...current, usuario: { ...current.usuario, ...record } }, expected_token)
    }
  }

  useEffect(() => {
    document.title = article ? `${article.title} | FiloDevs` : page_titles[page] ? `${page_titles[page]} | FiloDevs` : 'FiloDevs'
  }, [article, page])

  useLayoutEffect(() => {
    if (!loading) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [path, loading])

  return (
    <>
      <LoadingScreen closing={!loading} onMinimumElapsed={set_minimum_elapsed} />
      {!loading && (
        <div
          id="inicio"
          className={`site${page === 'aulas' ? ' site-lessons' : ''}`}
          data-transition={transition?.phase}
          style={{ '--page-direction': transition?.direction ?? 1 }}
        >
          <Header page={page} account={account} welcoming={auth_page && welcoming} onPhraseSave={save_phrase} />
          <main className="home-page" hidden={page !== 'inicio'}>
            <Hero active={page === 'inicio'} />
              <div className="container home-content">
                <StudySections key={content_revision} active={page === 'inicio'} gif={loading_gif} />
                <NewsSection
                  onRetry={retry_news}
                  articles={news?.articles.slice(0, 3) ?? []}
                  error={news === null}
                  pending={news === undefined}
                />
              </div>
          </main>
          {page === 'noticias' && (article_route ? (
            <ArticlePage key={path} article={article} pending={news === undefined} error={news === null} onRetry={retry_news} />
          ) : (
            <NewsPage initialResult={news} onNewsLoaded={set_news} onRetry={retry_news} gif={loading_gif} />
          ))}
          {page === 'biblioteca' && (
            <LibraryPage
              ready={transition?.phase !== 'enter'}
            />
          )}
          {page === 'admin' && <AdminPage account={account} onChanged={admin_changed} />}
          {page === 'simulado' && <QuizPage gif={loading_gif} />}
          {page === 'carreiras-estagios' && <CareersPage gif={loading_gif} />}
          {page === 'sobre-nos' && <AboutPage />}
          {page === 'explorar' && <ExplorePage gif={loading_gif} />}
          {page === 'filosofos' && <PhilosophersPage key={path} gif={loading_gif} />}
          {page === 'aulas' && <LessonsPage key={path} gif={loading_gif} />}
          {page === 'conta' && <AccountPage account={account} onChange={change_account} onDelete={delete_account} onPhraseSave={save_phrase} />}
          {auth_page && <AuthPage register={page === 'cadastro'} gif={loading_gif} onAuthenticated={change_account} onWelcome={set_welcoming} onFinish={finish_auth} />}
          {page !== 'aulas' && !auth_page && <Footer page={page} />}
        </div>
      )}
    </>
  )
}
