import { useEffect, useRef } from 'react'
import Logo from './Logo.jsx'
import { runPreloader } from './preloader.js'

export default function App() {
  const photo = useRef(null)

  useEffect(() => {
    runPreloader(photo.current)
  }, [])

  return (
    <div className="page">
      <header className="top">
        <Logo />
      </header>

      <picture className="photo">
        <source srcSet="/radnja-tabla.avif" type="image/avif" />
        <img
          ref={photo}
          src="/radnja-tabla.webp"
          width="660"
          height="848"
          alt="Izlog radnje Vila sa roze tablom na kojoj piše: Da je Vila biti lako, Vila bi bio svako!"
        />
      </picture>

      <main className="copy">
        <h1>Sajt je u izradi</h1>
        <p>
          Uskoro ćete parfeme, kozmetiku i poklone iz naše radnje u Sjenici moći
          da pogledate i ovde.
        </p>
        <a
          className="button"
          href="https://www.instagram.com/vila_komision_vila/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5.5" />
            <circle cx="12" cy="12" r="4.2" />
            <circle className="dot" cx="17.2" cy="6.8" r="1.2" />
          </svg>
          Pratite nas na Instagramu
        </a>
      </main>

      <footer className="footer">© {new Date().getFullYear()} Vila, Sjenica</footer>
    </div>
  )
}
