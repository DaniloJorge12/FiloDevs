import { useLayoutEffect, useRef } from 'react'
import portrait from '../assets/explorar-estatuas.png'

export default function Hero({ active }) {
  const hero_ref = useRef(null)

  useLayoutEffect(() => {
    if (!active) return

    const hero = hero_ref.current

    function update_banner() {
      hero.classList.toggle('hero-scrolled', window.scrollY > 16)
    }

    update_banner()
    window.addEventListener('scroll', update_banner, { passive: true })
    return () => window.removeEventListener('scroll', update_banner)
  }, [active])

  return (
    <section className="hero" ref={hero_ref} aria-labelledby="hero-title">
      <div className="hero-copy">
        <h1 id="hero-title">
          Pensar
          <br />
          muda tudo
        </h1>
        <p>Perguntas que atravessam a sala de aula. Ideias para entender o mundo e o seu lugar nele.</p>
      </div>
      <img className="hero-portrait" src={portrait} alt="" />
    </section>
  )
}
