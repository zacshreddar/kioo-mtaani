import type { CSSProperties } from "react";
import { ReadMagazineButton } from "@/components/buttons";
import { ContactForm } from "@/components/forms";
import { YouTubeLite } from "@/components/YouTubeLite";
import { ALBUMS, DJ, MIXES, NAV, SITE } from "@/lib/site";

/* ------------------------------- chrome ------------------------------- */
export function Header() {
  return (
    <>
      <header className="site-header">
        <a className="logo" href="/">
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
  return <footer>© Kioo Mtaani · Leo Zypherix · Sura Zetu Mtaa Wetu</footer>;
}

/* -------------------------------- hero -------------------------------- */
const TICKER = "SURA ZETU • MTAA WETU • KIOO MTAANI • THE CULTURE ISSUE • ";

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
            Culture, stories and art from the streets of Nairobi. A magazine,
            the mixes of Maad Spannah, a jigsaw to play and a 2027 poll of who
            Kenya is backing, by Leo Zypherix.
          </p>
          <ReadMagazineButton label="Read the magazine" />{" "}
          <a className="btn alt" href="/#mix">
            Hear the mixes
          </a>
        </div>
        <div className="stack">
          <img src="/cover-magazine.jpg" alt="Kioo Mtaani Issue 01, The Culture Issue" />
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

/* ----------------------- 02 · Maad Spannah mixes ----------------------- */
export function MixSection() {
  return (
    <section id="mix" className="wide">
      <div className="mix-head">
        <div>
          <div className="kicker">
            <span>02</span>The mixes
          </div>
          <h2>Maad Spannah</h2>
          <p className="note" style={{ margin: ".2em 0 0" }}>
            {DJ.nickname} · {DJ.city} · {DJ.aka} on YouTube
          </p>
        </div>
        <div className="form-actions mix-links">
          <a className="btn sm" href={DJ.channel} target="_blank" rel="noopener noreferrer">
            More on YouTube
          </a>
          <a className="btn alt sm" href={DJ.mixcloud} target="_blank" rel="noopener noreferrer">
            Mixcloud sets
          </a>
        </div>
      </div>

      <div className="mix-grid">
        {MIXES.map((m) => (
          <figure className="mix" key={m.id}>
            <div className="embed">
              <YouTubeLite id={m.id} title={m.title} />
            </div>
            <figcaption>
              <span className="kicker">{m.tag}</span>
              <h3>{m.title}</h3>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ----------------------------- 03 · play ----------------------------- */
export function PlaySection() {
  return (
    <section id="play">
      <div className="kicker">
        <span>03</span>Play
      </div>
      <h2>Piece it together</h2>
      <p>
        A jigsaw with a different Nairobi picture every time — finish it and send us a
        photo for Photos of the Week. Or have your say: pick where you are from on the
        map of Kenya and tell us who you are backing in 2027.
      </p>
      <a className="btn" href="/puzzle">
        Play the puzzle
      </a>{" "}
      <a className="btn alt" href="/poll">
        Take the 2027 poll
      </a>
    </section>
  );
}

/* ---------------------------- 05 · contact ---------------------------- */
export function ContactSection() {
  return (
    <section id="contact">
      <div className="kicker">
        <span>05</span>Contact
      </div>
      <h2>Get in touch</h2>
      <div className="box">
        <p style={{ margin: 0 }}>
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          <span className="note"> · Stockists, press, commissions</span>
        </p>
      </div>
      <ContactForm />
    </section>
  );
}
