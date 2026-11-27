import { useEffect, useRef } from 'react'
import book from '../assets/livro.webp'

export default function LibraryBanner() {
  const banner_ref = useRef(null)

  useEffect(() => {
    const banner = banner_ref.current
    const reduce_motion = window.matchMedia('(prefers-reduced-motion: reduce)')

    function update_banner() {
      const progress = reduce_motion.matches ? 0 : Math.min(window.scrollY / 240, 1)
      banner.style.setProperty('--shelf-scroll', String(progress))
    }

    update_banner()
    window.addEventListener('scroll', update_banner, { passive: true })
    reduce_motion.addEventListener('change', update_banner)
    return () => {
      window.removeEventListener('scroll', update_banner)
      reduce_motion.removeEventListener('change', update_banner)
    }
  }, [])

  return (
    <section className="library-banner" ref={banner_ref} aria-labelledby="library-title">
      <div className="library-banner-copy">
        <h1 id="library-title">Biblioteca</h1>
        <p>Encontre obras, explore conceitos e descubra como as ideias aparecem no dia a dia.</p>
      </div>
      <img className="library-book" src={book} alt="" />
    </section>
  )
}
