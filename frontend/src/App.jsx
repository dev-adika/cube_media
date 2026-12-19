
import "./App.css";
import { useEffect, useState } from "react";
import Admin from "./Admin";

const API_URL = "https://cube-medias-api.rastizy2007.workers.dev/api";

const programs = [
  {
    number: "01",
    category: "ENTREPRENEURIAT",
    title: "Les idées qui bâtissent demain",
    description:
      "Des initiatives, des parcours et des entrepreneurs qui font bouger les lignes.",
  },
  {
    number: "02",
    category: "SCIENCE & INNOVATION",
    title: "Comprendre pour transformer",
    description:
      "Les découvertes et innovations qui dessinent le monde de demain.",
  },
  {
    number: "03",
    category: "SOCIÉTÉ",
    title: "Les voix du changement",
    description:
      "Des conversations autour des idées qui font avancer notre société.",
  },
];

function Header() {
  return (
    <nav className="navbar">
      <a
        className="logo"
        href="/"
        aria-label="CUBE MÉDIAS - Accueil"
        translate="no"
      >
        <img
          src="/images/cube-logo.png"
          alt="CUBE MÉDIAS"
          className="logo-image"
          translate="no"
        />
      </a>

      <div className="nav-links">
        <a href="/">Accueil</a>
        <a href="/#univers">Nos univers</a>
        <a href="/#emissions">Émissions</a>
        <a href="/#apropos">À propos</a>
      </div>

      <a className="contact-link" href="/#contact">
        Nous contacter <span>↗</span>
      </a>
    </nav>
  );
}

function MediaPage({ type }) {
  const isTV = type === "tv";
  const name = isTV ? "CUBE TV" : "CUBE RADIO";

  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadEpisodes() {
      try {
        const response = await fetch(`${API_URL}/episodes`);

        if (!response.ok) {
          throw new Error("Impossible de charger les contenus.");
        }

        const data = await response.json();

        if (active) {
          const expectedType = isTV ? "TV" : "RADIO";

          const filteredEpisodes = data.filter((episode) => {
            const correctType = episode.program?.type === expectedType;
            const hasMedia = isTV
              ? Boolean(episode.videoUrl)
              : Boolean(episode.audioUrl);

            return correctType && hasMedia;
          });

          setEpisodes(filteredEpisodes);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadEpisodes();

    return () => {
      active = false;
    };
  }, [isTV]);

  return (
    <main className="media-page">
      <Header />

      <section className="media-hero">
        <p className="eyebrow">
          <span translate="no">CUBE MÉDIAS</span> /{" "}
          {isTV ? "UNIVERS IMAGE" : "UNIVERS SON"}
        </p>

        <h1 translate="no">
          CUBE <span>{isTV ? "TV" : "RADIO"}</span>
        </h1>

        <p className="media-description">
          {isTV
            ? "Des histoires, des découvertes et des images pour inspirer et faire avancer les idées."
            : "Des voix, des échanges et des conversations pour apprendre, comprendre et entreprendre."}
        </p>

        {loading && (
          <div className="media-empty">
            <h2>Chargement des contenus...</h2>
            <p>
              Nous préparons votre expérience{" "}
              <span translate="no">{name}</span>.
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="media-empty">
            <h2>Contenus momentanément indisponibles</h2>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && episodes.length === 0 && (
          <div className="media-empty">
            <div className="media-icon">{isTV ? "▶" : "♫"}</div>

            <p className="eyebrow">
              <span translate="no">CUBE MÉDIAS</span>
            </p>

            <h2>
              {isTV
                ? "Les images arrivent bientôt."
                : "Les voix arrivent bientôt."}
            </h2>

            <p>
              Aucun contenu {isTV ? "vidéo" : "audio"} n'est encore publié.
              Les nouveaux épisodes apparaîtront ici automatiquement.
            </p>
          </div>
        )}

        {!loading && !error && episodes.length > 0 && (
          <div
            style={{
              width: "100%",
              maxWidth: "1000px",
              margin: "45px auto",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "25px",
              textAlign: "left",
            }}
          >
            {episodes.map((episode) => (
              <article
                key={episode.id}
                style={{
                  background: "#181818",
                  border: "1px solid #333",
                  borderRadius: "14px",
                  padding: "18px",
                  overflow: "hidden",
                }}
              >
                {isTV ? (
                  <video
                    controls
                    preload="metadata"
                    poster={episode.thumbnail || undefined}
                    style={{
                      width: "100%",
                      borderRadius: "10px",
                      background: "#000",
                    }}
                  >
                    <source src={episode.videoUrl} />
                    Votre navigateur ne prend pas en charge la vidéo.
                  </video>
                ) : (
                  <div
                    style={{
                      padding: "28px 15px",
                      background: "#242424",
                      borderRadius: "10px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: "42px", marginBottom: "15px" }}>
                      ♫
                    </div>

                    <audio
                      controls
                      preload="none"
                      style={{ width: "100%" }}
                    >
                      <source src={episode.audioUrl} />
                      Votre navigateur ne prend pas en charge l'audio.
                    </audio>
                  </div>
                )}

                <p className="eyebrow" style={{ marginTop: "18px" }}>
                  {episode.program?.title || (
                    <span translate="no">{name}</span>
                  )}
                </p>

                <h2 style={{ margin: "8px 0", fontSize: "21px" }}>
                  {episode.title}
                </h2>

                {episode.description && (
                  <p style={{ lineHeight: 1.6, opacity: 0.8 }}>
                    {episode.description}
                  </p>
                )}

                {episode.publishedAt && (
                  <small style={{ opacity: 0.6 }}>
                    Publié le{" "}
                    {new Date(episode.publishedAt).toLocaleDateString("fr-FR")}
                  </small>
                )}
              </article>
            ))}
          </div>
        )}

        <a className="primary-button" href="/">
          ← Retour à l'accueil
        </a>
      </section>

      <footer>
        <a
          className="logo footer-logo"
          href="/"
          aria-label="CUBE MÉDIAS - Accueil"
          translate="no"
        >
          <img
            src="/images/cube-logo.png"
            alt="CUBE MÉDIAS"
            className="logo-image"
            translate="no"
          />
        </a>

        <p>L'écran des idées. La voix de l'avenir.</p>
        <a href="mailto:contact@cubemedias.com">Nous écrire ↗</a>
        <small>© 2026 CUBE MÉDIAS — Tous droits réservés.</small>
      </footer>
    </main>
  );
}

function Home() {
  return (
    <main>
      <nav className="navbar">
        <a
          className="logo"
          href="#accueil"
          aria-label="CUBE MÉDIAS - Accueil"
          translate="no"
        >
          <img
            src="/images/cube-logo.png"
            alt="CUBE MÉDIAS"
            className="logo-image"
            translate="no"
          />
        </a>

        <div className="nav-links">
          <a href="#accueil">Accueil</a>
          <a href="#univers">Nos univers</a>
          <a href="#emissions">Émissions</a>
          <a href="#apropos">À propos</a>
        </div>

        <a className="contact-link" href="#contact">
          Nous contacter <span>↗</span>
        </a>
      </nav>

      <section className="hero" id="accueil">
        <div className="hero-content">
          <p className="eyebrow">
            <span className="live-dot" />
            LE MÉDIA DES IDÉES ET DE L'AVENIR
          </p>

          <h1 className="typing-title">
            <span className="slogan-line slogan-first">
              L'écran des idées.
            </span>
            <span className="slogan-line slogan-second">
              La voix de l'avenir.
            </span>
          </h1>

          <p className="hero-description">
            Nous donnons la parole aux esprits créatifs, aux entrepreneurs
            et aux passionnés de science qui construisent le monde de demain.
          </p>

          <div className="hero-actions">
            <a href="#univers" className="primary-button">
              Explorer <span translate="no">CUBE MÉDIAS</span> <span>↗</span>
            </a>
            <a href="#apropos" className="secondary-button">
              Découvrir notre vision
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />
          <div className="visual-center">
            <span translate="no">C</span>
            <small>CRÉER · INFORMER · INSPIRER</small>
          </div>
          <div className="visual-caption">
            <span>01 / 03</span>
            <span>UN AUTRE REGARD SUR LE MONDE</span>
          </div>
        </div>

        <div className="hero-bottom">
          <span>01 — UNE NOUVELLE VISION DES MÉDIAS</span>
          <span>TOGO · AFRIQUE</span>
        </div>
      </section>

      <section className="univers" id="univers">
        <div className="section-heading">
          <div>
            <p className="eyebrow">NOS UNIVERS</p>
            <h2>
              Un média. <span>Plusieurs horizons.</span>
            </h2>
          </div>
          <p>Des contenus pour apprendre, comprendre et entreprendre.</p>
        </div>

        <div className="universe-grid">
          <a className="universe-card tv-card" href="/tv">
            <span className="card-index">01 / IMAGE</span>
            <div>
              <p><span translate="no">CUBE MÉDIAS</span> PRÉSENTE</p>
              <h3 translate="no">
                CUBE <span>TV</span>
              </h3>
              <p>Des histoires et des images qui inspirent.</p>
              <span className="coming-soon">
                DÉCOUVRIR <span translate="no">CUBE TV</span> ↗
              </span>
            </div>
            <span className="card-arrow">↗</span>
          </a>

          <a className="universe-card radio-card" href="/radio">
            <span className="card-index">02 / SON</span>
            <div>
              <p><span translate="no">CUBE MÉDIAS</span> PRÉSENTE</p>
              <h3 translate="no">
                CUBE <span>RADIO</span>
              </h3>
              <p>Des voix, des idées et des conversations.</p>
              <span className="coming-soon">
                DÉCOUVRIR <span translate="no">CUBE RADIO</span> ↗
              </span>
            </div>
            <span className="card-arrow">↗</span>
          </a>
        </div>
      </section>

      <section className="programs" id="emissions">
        <div className="section-heading">
          <div>
            <p className="eyebrow">LES SUJETS QUI NOUS ANIMENT</p>
            <h2>
              Penser. Oser. <span>Construire.</span>
            </h2>
          </div>
          <span className="section-number">03 — NOS THÉMATIQUES</span>
        </div>

        <div className="program-list">
          {programs.map((program) => (
            <article className="program-row" key={program.number}>
              <span className="program-number">{program.number}</span>
              <div>
                <p className="program-category">{program.category}</p>
                <h3>{program.title}</h3>
                <p className="program-description">{program.description}</p>
              </div>
              <span className="program-arrow">↗</span>
            </article>
          ))}
        </div>
      </section>

      <section className="about" id="apropos">
        <p className="eyebrow">NOTRE CONVICTION</p>
        <h2>
          Les idées méritent
          <br />
          <span>une scène.</span>
        </h2>
        <p>
          <span translate="no">CUBE MÉDIAS</span> est un espace de découverte,
          de transmission et d'inspiration dédié à l'entrepreneuriat, à la
          science et à l'innovation.
        </p>
      </section>

      <footer id="contact">
        <a
          className="logo footer-logo"
          href="#accueil"
          aria-label="CUBE MÉDIAS - Accueil"
          translate="no"
        >
          <img
            src="/images/cube-logo.png"
            alt="CUBE MÉDIAS"
            className="logo-image"
            translate="no"
          />
        </a>

        <p>L'écran des idées. La voix de l'avenir.</p>
        <a href="mailto:contact@cubemedias.com">Nous écrire ↗</a>
        <small>© 2026 CUBE MÉDIAS — Tous droits réservés.</small>
      </footer>
    </main>
  );
}

export default function App() {
  const path = window.location.pathname;

  if (path === "/admin") return <Admin />;
  if (path === "/tv") return <MediaPage type="tv" />;
  if (path === "/radio") return <MediaPage type="radio" />;

  return <Home />;
}
