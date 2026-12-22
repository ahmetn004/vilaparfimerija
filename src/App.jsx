export default function App() {
  return (
    <main className="page">
      <div className="art" aria-hidden="true" />
      <header className="brand">Vila</header>
      <div className="copy">
        <h1 className="title">
          <span>Parfimerija</span>
          <span className="accent">stiže uskoro</span>
        </h1>
        <p className="context">
          Sajt je u izradi. Parfemi, kozmetika i sitnice za svaki dan, uskoro na
          jednom mestu.
        </p>
        <a
          className="button"
          href="https://www.instagram.com/vila_komision_vila/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Pratite nas na Instagramu
        </a>
      </div>
      <footer className="footer">© {new Date().getFullYear()} Vila Parfimerija</footer>
    </main>
  )
}
