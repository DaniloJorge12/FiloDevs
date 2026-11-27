import { AccountPage, LoginDialog, RegisterPage } from './pages/AccountPages.jsx'
import { save_account, saved_account } from './services/account.js'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import StudySections from './components/StudySections.jsx'
import NewsSection from './components/NewsSection.jsx'
import Footer from './components/Footer.jsx'
import LoadingScreen from './components/LoadingScreen.jsx'
import ReadingDialog from './components/ReadingDialog.jsx'
import ArticlePage from './pages/ArticlePage.jsx'
import NewsPage from './pages/NewsPage.jsx'
import LibraryPage from './pages/LibraryPage.jsx'
import ExplorePage from './pages/ExplorePage.jsx'
import DebatePage from './pages/DebatePage.jsx'
import QuizPage from './pages/QuizPage.jsx'
import LessonsPage from './pages/LessonsPage.jsx'
import PhilosophersPage from './pages/PhilosophersPage.jsx'
import { getCurrentPath, newsPath, siteUrl } from './services/navigation.js'
import { getHome, getLessons, getLibrary, getNews } from './services/content.js'
import { preloadCatalogImages } from './services/preload.js'

const page_titles = {
  conta: 'Minha conta',
  cadastro: 'Criar conta',
  noticias: 'Notícias',
  biblioteca: 'Biblioteca',
  explorar: 'Explorar',
  aulas: 'Aulas',
  debate: 'Debate',
  simulado: 'Simulado',
  filosofos: 'Filósofos',
}

const page_order = ['inicio', 'explorar', 'noticias', 'biblioteca', 'filosofos', 'debate', 'simulado', 'aulas']
const loading_gif = `${import.meta.env.BASE_URL}logo-formando.gif`

function page_index(path) {
  return Math.max(0, page_order.indexOf(path.split('/')[1]))
}

export default function App() {
  const [minimum_elapsed, set_minimum_elapsed] = useState(false)
  const [catalog, set_catalog] = useState(null)
  const [news, set_news] = useState(undefined)
  const [news_attempt, set_news_attempt] = useState(0)
  const [path, set_path] = useState(getCurrentPath)
  const current_path = useRef(path)
  const [transition, set_transition] = useState(null)
  const [account, set_account] = useState(saved_account)
  const [login_open, set_login_open] = useState(false)

  function change_account(value) {
    save_account(value)
    set_account(value)
  }

  const [reading, set_reading] = useState(null)
  const [route, subject_id] = path.slice(1).split('/')
  const page = Object.hasOwn(page_titles, route) ? route : 'inicio'
  const article_route = page === 'noticias' && Boolean(subject_id)
  const article = article_route ? news?.articles.find((item) => newsPath(item) === path) : undefined
  const loading = !minimum_elapsed || !catalog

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

      set_reading(null)
      const direction =
        page_index(next) < page_index(current) || (next === '/biblioteca' && current.startsWith('/biblioteca/'))
          ? -1
          : 1

      function show_page() {
        current_path.current = next
        set_path(next)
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
      if (link.pathname !== window.location.pathname) {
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

    Promise.allSettled([getHome(), getLibrary(), getLessons()]).then(async (results) => {
      if (!active) return

      const [home, library, lessons] = results.map((result) => (result.status === 'fulfilled' ? result.value : null))
      const next_catalog = { home, library, lessons }

      await preloadCatalogImages(next_catalog)
      if (active) set_catalog(next_catalog)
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
          <Header page={page} account={account} onLogin={() => set_login_open(true)} />
          <main className="home-page" hidden={page !== 'inicio'}>
            <Hero active={page === 'inicio'} />
            {catalog.home ? (
              <div className="container home-content">
                <StudySections ethics={catalog.home.ethics} debate={catalog.home.debate} onOpen={set_reading} />
                <NewsSection
                  articles={news?.articles.slice(0, 3) ?? []}
                  error={news === null}
                  pending={news === undefined}
                />
              </div>
            ) : (
              <p className="container news-status" role="status">
                Não foi possível carregar o conteúdo da home.
              </p>
            )}
          </main>
          {page === 'noticias' && (article_route ? (
            <ArticlePage key={path} article={article} pending={news === undefined} error={news === null} onRetry={retry_news} />
          ) : (
            <NewsPage initialResult={news} onNewsLoaded={set_news} onRetry={retry_news} gif={loading_gif} />
          ))}
          {page === 'biblioteca' && (
            <LibraryPage
              subjects={catalog.library}
              subjectId={subject_id}
              articles={news?.articles ?? []}
              onOpen={set_reading}
            />
          )}
          {page === 'debate' && <DebatePage article={news?.featured} />}
          {page === 'simulado' && <QuizPage />}
          {page === 'explorar' && <ExplorePage onOpen={set_reading} />}
          {page === 'filosofos' && <PhilosophersPage />}
          {page === 'aulas' && <LessonsPage initialLessons={catalog.lessons} loadLessons={getLessons} gif={loading_gif} />}
          {page === 'conta' && <AccountPage account={account} onChange={change_account} onLogin={() => set_login_open(true)} />}
          {page === 'cadastro' && <RegisterPage onLogin={() => set_login_open(true)} />}
          {page !== 'aulas' && <Footer />}
          {login_open && <LoginDialog onClose={() => set_login_open(false)} onLogin={value => {
            change_account({ token: value.token, usuario: value.usuario })
            set_login_open(false)
            if (page === 'cadastro') {
              window.history.replaceState(null, '', siteUrl('/conta'))
              window.dispatchEvent(new PopStateEvent('popstate'))
            }
          }} />}
        </div>
      )}
      {reading && <ReadingDialog content={reading} onClose={() => set_reading(null)} />}
    </>
  )
}
