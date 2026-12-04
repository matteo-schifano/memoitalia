import type { Metadata } from "next";
import Header from "@/components/Header";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import Cursor from "@/components/Cursor";
import { Star } from "@/components/ui";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/social";

// Primi punti vendita (dal cliente, 12/11/2026), ancora "in arrivo"
// rivenditori confermati (4/12/2026)
const STORES = [
  { name: "Conad", city: "Cavriago (RE)" },
  { name: "Piel Dorada", city: "Centro estetico · Cavriago (RE)" },
  { name: "Ninja Club Padel", city: "Cavriago (RE)" },
  { name: "Notari Sport Club", city: "Montecchio Emilia (RE)" },
  { name: "New Padel", city: "Soliera (MO)" },
  { name: "Market Borgo", city: "Felino (PR)" },
];

export const metadata: Metadata = {
  title: "Contatti · Mèmo",
  description: "Scrivi a Mèmo, diventa rivenditore o scopri dove trovare le barrette Mèmo.",
};

// Proposta per il punto vendita, dalla presentazione del brand.
const RETAIL = [
  { title: "Box da 12", text: "Si ordina in box da 12 barrette, di un solo gusto o Experience con tutti e 4. Ogni barretta ha la sua confezione: perfetta per l'acquisto d'impulso e la merenda." },
  { title: "Espositore da terra", text: "I quattro gusti esposti insieme, con l'espositore fornito da Mèmo." },
  { title: "Riordino semplice", text: "Poche referenze, riconoscibili e facili da reintegrare." },
];

export default function ContattiPage() {
  return (
    <>
      <Cursor />
      <Header />
      <main className="page">
        <PageHero
          lines={["Parliamone", "insieme."]}
          lead="Una domanda su Mèmo, una proposta per la tua attività o la voglia di sapere dove trovarci: siamo qui."
          art={<img className="pg-hero-art pg-hero-art--sit" src="/img/brand/elefante-telefono.webp" alt="" aria-hidden width={800} height={842} />}
        >
          <nav className="pg-jump" aria-label="Sezioni della pagina">
            <a href="#scrivici">Scrivici</a>
            <a href="#rivenditori">Rivenditori e GDO</a>
            <a href="#dove-trovarci">Dove trovarci</a>
          </nav>
        </PageHero>

        {/* Scrivici */}
        <section className="container ct-grid" id="scrivici">
          <div className="ct-info pg-reveal">
            <span className="eyebrow eyebrow--blue">Scrivici</span>
            <h2 className="pg-h2">
              Scrivici, <span>non ce lo scordiamo.</span>
            </h2>
            <ul className="ct-cards">
              <li>
                <small>Email</small>
                <a href="mailto:info@memoitalia.it">info@memoitalia.it</a>
              </li>
              <li>
                <small>Instagram</small>
                <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
                  @{INSTAGRAM_HANDLE}
                </a>
              </li>
              <li>
                <small>Sede</small>
                <span>
                  Mèmo Italia SRLS
                  <br />
                  Via Tagliavini 10, Cavriago (RE)
                </span>
              </li>
            </ul>
          </div>
          <div className="ct-form pg-reveal">
            <ContactForm kind="privato" />
          </div>
        </section>

        {/* Rivenditori e GDO */}
        <section className="ct-retail" id="rivenditori">
          <div className="container ct-grid">
            <div className="pg-reveal">
              <span className="eyebrow eyebrow--light">Rivenditori e GDO</span>
              <h2 className="pg-h2 pg-h2--light">
                Porta Mèmo <span>nella tua attività.</span>
              </h2>
              <p className="ct-retail-lead">
                Supermercati, negozi, bar, palestre e punti vendita selezionati: Mèmo è pensata per lo scaffale. <strong>Prezzo su richiesta</strong>, in base alle quantità e ai prodotti che ti interessano.
              </p>
              <ul className="ct-retail-list">
                {RETAIL.map((r) => (
                  <li key={r.title}>
                    <Star className="tag-star" />
                    <div>
                      <strong>{r.title}</strong>
                      <span>{r.text}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="ct-form ct-form--card pg-reveal">
              <ContactForm kind="rivenditore" />
            </div>
          </div>
        </section>

        {/* Dove trovarci */}
        <section className="container ct-stores" id="dove-trovarci">
          <div className="pg-reveal">
            <span className="eyebrow eyebrow--blue">Dove trovarci</span>
            <h2 className="pg-h2">
              Mèmo <span>vicino a te.</span>
            </h2>
            <p className="ct-stores-lead">Presto le barrette Mèmo saranno anche nei negozi.</p>
          </div>
          {/* Coming soon con i primi punti vendita (12/11/2026): quando aprono, tolto "In arrivo" diventano schede negozio */}
          <div className="ct-soon pg-reveal">
            <span className="ct-store-pin" aria-hidden>
              <svg viewBox="0 0 24 24">
                <path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
              </svg>
            </span>
            <h3>
              I primi punti vendita <span>stanno arrivando.</span>
            </h3>
            <p>Presto trovi Mèmo anche qui:</p>
            <ul className="ct-soon-list">
              {STORES.map((s) => (
                <li key={s.name}>
                  <strong>{s.name}</strong>
                  <span className="ct-soon-city">{s.city}</span>
                  <span className="ct-soon-tag">In arrivo</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}
