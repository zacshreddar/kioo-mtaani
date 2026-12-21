import type { CSSProperties } from "react";
import { OrderButton, ReadMagazineButton } from "@/components/buttons";
import { ALBUMS, NAV } from "@/lib/site";

/* ------------------------------- chrome ------------------------------- */
export function Header() {
  return (
    <>
      <header className="site-header">
        <a className="logo" href="#top">
          KIOO
        </a>
        <nav className="site-nav" aria-label="Sections">
          {NAV.map((n) => (
            <a key={n.href} href={n.href}>
              {n.label}
            </a>
          ))}
        </nav>
      </header>
      <div className="flag" />
    </>
  );
}

export function Footer() {
  return (
    <footer>© Kioo Mtaani · Leo Zypherix · Sura Zetu Mtaa Wetu</footer>
  );
}

/* -------------------------------- hero -------------------------------- */
const TICKER =
  "SURA ZETU • MTAA WETU • KIOO MTAANI • THE CULTURE ISSUE • ";

export function Hero() {
  return (
    <>
      <section className="hero">
        <div>
          <div className="kicker">Kioo Mtaani · Issue 01</div>
          <h1>
            Sura <em>zetu.</em>
            <br />
            <span className="o">Mtaa</span> wetu.
          </h1>
          <p>
            Culture, stories and art from the streets of Nairobi. A magazine, a
            novel, merch and digital art by Leo Zypherix.
          </p>
          <ReadMagazineButton label="Read the magazine" />{" "}
          <a className="btn alt" href="#shirts">
            Shop merch
          </a>
        </div>
        <div className="stack">
          <img
            src="/cover-magazine.jpg"
            alt="Kioo Mtaani Issue 01, The Culture Issue"
          />
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div>{TICKER.repeat(8)}</div>
      </div>
    </>
  );
}

/* ------------------------------ magazine ------------------------------ */
export function MagazineSection() {
  return (
    <section id="magazine">
      <div className="split">
        <img
          className="mag-cover"
          src="/cover-magazine.jpg"
          alt="Kioo Mtaani cover"
          loading="lazy"
        />
        <div>
          <div className="kicker">
            <span>01</span>The magazine
          </div>
          <h2>The Culture Issue</h2>
          <p>
            Bien on the world stage, AFCON 2027, Sheng, matatu art and the
            culture that makes the mtaa.
          </p>
          <div className="chips">
            <span>Music</span>
            <span>Football</span>
            <span>Baba Raila tribute</span>
            <span>Nightlife</span>
            <span>Albums of 2026</span>
            <span>Sheng</span>
          </div>
          <ReadMagazineButton label="Read online" />{" "}
          <a className="btn alt" href="/kioo-mtaani-issue-01.pdf" download>
            Download PDF
          </a>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------- albums ------------------------------- */
export function AlbumsSection() {
  return (
    <section id="albums">
      <div className="kicker">
        <span>Music</span>Albums of 2026
      </div>
      <h2>Albums for after dark</h2>
      <p>
        Nairobi’s nights in 2026 sounded like full albums. Here are the Kenyan
        albums and EPs that defined the year, from the pages of Issue 01.
      </p>

      <div className="grid">
        {ALBUMS.map((a) => (
          <div
            key={a.no}
            className="item album"
            style={{ "--album": `url(/${a.image})` } as CSSProperties}
          >
            <div className="kicker">{a.no}</div>
            <h3>{a.title}</h3>
            <p className="note" style={{ margin: "0 0 8px" }}>
              {a.artist} · {a.when}
            </p>
            <p style={{ fontSize: 15, margin: 0 }}>{a.blurb}</p>
            <p style={{ margin: "12px 0 0" }}>
              <a
                className="btn alt sm"
                href={a.spotify}
                target="_blank"
                rel="noopener noreferrer"
              >
                Listen to {a.artist} on Spotify
              </a>
            </p>
          </div>
        ))}
      </div>

      <p className="note" style={{ marginTop: 22 }}>
        49% rise in local music consumption on Spotify in Kenya · 5 of the top
        10 albums on Spotify Kenya were Kenyan · 7 of the top 10 songs featured
        Kenyan talent.
      </p>
      <p style={{ marginTop: 18 }}>
        <ReadMagazineButton label="Read it in the magazine" />
      </p>
    </section>
  );
}

/* -------------------------------- book -------------------------------- */
export function BookSection() {
  return (
    <section id="book">
      <div className="split flip">
        <div>
          <div className="kicker">
            <span>02</span>The novel
          </div>
          <h2>
            Vumbi na Moto{" "}
            <span className="note" style={{ fontSize: ".5em" }}>
              (Dust and Fire)
            </span>
          </h2>
          <p>
            Set in the Great Rift Valley of a future Kenya, beneath two moons.
            Ten chapters, 100 pages, and a glossary of Swahili words at the
            back.
          </p>
          <div className="chips">
            <span>Sci-fi</span>
            <span>Swahili words</span>
            <span>Rift Valley</span>
          </div>
          <a className="btn" href="/vumbi-na-moto.pdf">
            Read the ebook
          </a>
        </div>

        <div className="cover">
          <svg viewBox="0 0 300 450" aria-hidden="true">
            <defs>
              <linearGradient id="sk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#0a0405" />
                <stop offset=".55" stopColor="#3a0d05" />
                <stop offset="1" stopColor="#b8420f" />
              </linearGradient>
              <radialGradient id="m1">
                <stop offset="0" stopColor="#fff7e0" />
                <stop offset=".7" stopColor="#d9c9a0" />
                <stop offset="1" stopColor="#9d8a5c" />
              </radialGradient>
              <radialGradient id="m2">
                <stop offset="0" stopColor="#ffd9c4" />
                <stop offset="1" stopColor="#d9784a" />
              </radialGradient>
            </defs>
            <rect width="300" height="450" fill="url(#sk)" />
            <g fill="#fff" opacity=".7">
              <circle cx="40" cy="30" r="1" />
              <circle cx="120" cy="22" r="1.2" />
              <circle cx="170" cy="60" r="1" />
              <circle cx="260" cy="26" r="1.2" />
              <circle cx="20" cy="110" r="1" />
              <circle cx="280" cy="90" r="1" />
            </g>
            <circle cx="85" cy="78" r="30" fill="url(#m1)" />
            <circle cx="215" cy="112" r="15" fill="url(#m2)" />
            <path
              d="M0 330 L40 300 L80 322 L130 280 L175 318 L225 290 L300 330 L300 450 L0 450Z"
              fill="#1a0805"
            />
            <path
              d="M0 380 L60 350 L110 372 L150 340 L205 372 L260 348 L300 372 L300 450 L0 450Z"
              fill="#0b0403"
            />
            <path
              d="M140 342 L150 372 L145 400 L156 450"
              stroke="#ff5a1f"
              strokeWidth="3"
              fill="none"
            />
            <path
              d="M148 345 L152 372 L148 400 L158 450"
              stroke="#ffb347"
              strokeWidth="1"
              fill="none"
              opacity=".8"
            />
          </svg>
          <div className="t">
            <small>A NOVEL</small>
            <b>
              VUMBI
              <br />
              NA MOTO
            </b>
            <i>(Dust and Fire)</i>
          </div>
          <em className="by">Leo Zypherix</em>
        </div>
      </div>
    </section>
  );
}
