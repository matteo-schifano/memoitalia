"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { SHOP_OPEN } from "@/lib/shop";
import { WELCOME_CODE, WELCOME_END } from "@/lib/promo";

// Finestra all'ingresso col codice WELCOME10 (11/12/2026, richiesta dell'utente).
// Compare una volta sola: chiusa (X, «No grazie», Esc, clic fuori) non torna più su quel browser.
// Mai in cassa, nella pagina dell'ordine e nell'area utente; sparisce da sola alla scadenza del codice.
const SEEN_KEY = "memo-welcome10-visto";
const HIDDEN_ON = ["/checkout", "/ordine", "/account", "/prova-pagamento", "/anteprima"];

export default function WelcomePopup() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!SHOP_OPEN || Date.now() >= WELCOME_END) return;
    if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return;
    try {
      if (localStorage.getItem(SEEN_KEY)) return;
    } catch {
      return;
    }
    const t = window.setTimeout(() => setOpen(true), 1200);
    return () => window.clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    window.__lenis?.stop();
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.__lenis?.start();
    };
  }, [open]);

  function close() {
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {}
    setOpen(false);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(WELCOME_CODE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {}
  }

  if (!open) return null;
  return (
    <div className="wp-backdrop" onClick={close}>
      <div className="wp" role="dialog" aria-modal="true" aria-labelledby="wp-title" onClick={(e) => e.stopPropagation()}>
        <button ref={closeBtn} className="wp-close" type="button" onClick={close} aria-label="Chiudi">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </button>
        <img className="wp-img" src="/img/products/box-misto-ombra.webp" alt="" width={600} height={600} />
        <div className="wp-body">
          <p className="wp-eyebrow">Benvenuto in squadra</p>
          <h2 id="wp-title" className="wp-title">-10% su tutto</h2>
          <p className="wp-text">
            Usa il codice in cassa: vale su tutto il carrello, senza minimo d&apos;ordine. Fino al 16 dicembre.
          </p>
          <button className="wp-code" type="button" onClick={copy} aria-label={`Copia il codice ${WELCOME_CODE}`}>
            <span>{WELCOME_CODE}</span>
            <small aria-live="polite">{copied ? "Copiato!" : "Copia"}</small>
          </button>
          <a className="btn btn--blue wp-cta" href="/shop" onClick={close}>
            Vai allo shop
          </a>
          <button className="wp-skip" type="button" onClick={close}>
            No grazie
          </button>
        </div>
      </div>
    </div>
  );
}
