"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useCart } from "./CartProvider";
import { Star } from "./ui";
import { useShopOpen } from "@/lib/useShopOpen";
import { SHOP_OPEN } from "@/lib/shop";

// Codice WELCOME10 (10% su tutto, dal 10/12 al 16/12/2026 23:59, deciso l'11/12):
// la scritta in cima al sito sparisce da sola alla scadenza.
const WELCOME_END = Date.parse("2026-12-16T23:59:59+01:00");

function WelcomePromo() {
  return (
    <span>
      -10% su tutto con il codice <b className="topbar-code">WELCOME10</b> fino al 16 dicembre
    </span>
  );
}

type NavItem = { href: string; label: string; sub?: { href: string; label: string }[] };

// "Avvisami al lancio" ha già il suo pulsante a destra, quindi non sta nel menu.
// Con lo shop chiuso (lib/shop.ts) spariscono la voce Shop e il carrello, tranne nell'anteprima col link segreto.
const SHOP_NAV: NavItem = {
  href: "/shop",
  label: "Shop",
  sub: [
    { href: "/shop/barrette", label: "Barrette" },
    { href: "/shop/integratore", label: "Integratore" },
  ],
};
const PAGES_NAV: NavItem[] = [
  { href: "/chi-siamo", label: "Chi siamo" },
  { href: "/faq", label: "FAQ" },
  { href: "/contatti", label: "Contatti" },
];

export default function Header() {
  const { count, setOpen, bump } = useCart();
  const shopOpen = useShopOpen();
  const NAV = shopOpen ? [SHOP_NAV, ...PAGES_NAV] : PAGES_NAV;
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const badge = useRef<HTMLSpanElement>(null);
  const [promo, setPromo] = useState(SHOP_OPEN && Date.now() < WELCOME_END);

  // la pagina può essere stata preparata prima della scadenza: si ricontrolla nel browser
  useEffect(() => {
    if (Date.now() >= WELCOME_END) setPromo(false);
  }, []);

  // L'header resta sempre visibile, anche scorrendo verso il basso (scelta del cliente):
  // allo scroll cambia solo aspetto (più in alto e con più ombra).
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!bump || !badge.current) return;
    gsap.fromTo(badge.current, { scale: 1.8, rotate: -20 }, { scale: 1, rotate: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
  }, [bump]);

  return (
    <>
      <div className="topbar" aria-label="Novità">
        <div className="topbar-track">
          {Array.from({ length: 2 }).map((_, k) => (
            <div className="topbar-group" key={k} aria-hidden={k > 0}>
              {promo && (
                <>
                  <WelcomePromo />
                  <Star className="topbar-star" />
                </>
              )}
              {/* dopo il lancio (shop aperto a tutti, scelta del 24/11/2026): la spedizione gratis da 40 € */}
              <span>{SHOP_OPEN ? "Spedizione gratuita da 40 €" : "Lo shop apre a breve: lascia i tuoi contatti e ti avvisiamo al lancio"}</span>
              <Star className="topbar-star" />
              <span>{SHOP_OPEN ? "Consegna in 24/48 ore in tutta Italia" : "Spedizioni in tutta Italia"}</span>
              <Star className="topbar-star" />
              {promo && (
                <>
                  <WelcomePromo />
                  <Star className="topbar-star" />
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <header className={`header ${scrolled ? "is-scrolled" : ""}`}>
        <a href="/#top" className="header-logo" aria-label="Mèmo, torna all'inizio">
          <img src="/img/brand/logo.png" alt="Mèmo, il buono memorabile" width={190} height={52} />
        </a>

        <nav className={`header-nav ${menu ? "is-open" : ""}`} aria-label="Principale">
          {NAV.map((n) => (
            <div className="nav-item" key={n.href}>
              <a href={n.href} onClick={() => setMenu(false)} className="header-link">
                <span className="hl-mask">
                  <span data-text={n.label}>{n.label}</span>
                </span>
              </a>
              {n.sub && (
                <div className="nav-sub">
                  <div className="nav-sub-inner">
                    {n.sub.map((s) => (
                      <a key={s.href} href={s.href} onClick={() => setMenu(false)}>
                        {s.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="header-actions">
          {SHOP_OPEN ? (
            <a href="/shop" className="btn btn--blue btn--sm header-cta" data-cursor="Shop">
              Acquista
            </a>
          ) : (
            <a href="/#founder" className="btn btn--blue btn--sm header-cta" data-cursor="Iscriviti">
              Avvisami al lancio
            </a>
          )}
          {/* area utente (20/11/2026): come il carrello, solo a shop aperto */}
          {shopOpen && (
            <a className="cart-btn account-btn" href="/account" aria-label="Il tuo account" data-cursor="Account">
              <svg viewBox="0 0 24 24" aria-hidden>
                <path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8.5c.8-3.4 3.6-5.5 7-5.5s6.2 2.1 7 5.5" />
              </svg>
            </a>
          )}
          {shopOpen && (
            <button className="cart-btn" onClick={() => setOpen(true)} aria-label={`Apri il carrello, ${count} articoli`} data-cursor="Carrello">
              <svg viewBox="0 0 24 24" aria-hidden>
                <path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Zm4 0V6a3 3 0 0 1 6 0v2" />
              </svg>
              <span className="cart-count" ref={badge}>{count}</span>
            </button>
          )}
          <button className={`burger ${menu ? "is-open" : ""}`} onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>
            <span />
            <span />
          </button>
        </div>
      </header>
    </>
  );
}
