"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Swoosh, Arrow } from "./ui";
import { PRIVACY_URL } from "@/lib/legal";
import { trackLead } from "@/lib/tracking";
import { readUtm } from "@/lib/utm";
import { SHOP_OPEN } from "@/lib/shop";

gsap.registerPlugin(ScrollTrigger);

type Status = { kind: "idle" | "sending" | "ok" | "error"; title?: string; message?: string };

// Al posto del ventaglio di barrette c'è la box Experience, con bollino ed elefantino.
// Dopo il lancio (shop aperto a tutti) la sezione diventa la newsletter «Unisciti alla squadra» (24/11/2026; titolo cambiato il 10/12):
// stesso modulo e stesso consenso, provenienza «newsletter» invece di «lancio».
const SOURCE = SHOP_OPEN ? "newsletter" : "lancio";

export default function FounderBox() {
  const root = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: ".fb-boxwrap", start: "top 85%", end: "center 45%", scrub: 0.8 } });
        tl.from(".fb-box", { y: 70, rotate: -12, scale: 0.85, ease: "power2.out" }, 0)
          .from(".fb-sticker", { scale: 0, ease: "back.out(2)" }, 0.4);
        // il bollino gira mentre si scorre, come quello della foto in alto
        gsap.to(".fb-sticker svg", {
          rotate: 360,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 1 },
        });
        gsap.from(".fb-copy > *", {
          y: 50,
          opacity: 0,
          stagger: 0.07,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: ".fb-copy", start: "top 80%" },
        });
        gsap.to(".fb-mascot", { y: -12, rotate: 3, duration: 1.8, yoyo: true, repeat: -1, ease: "sine.inOut" });
      });
    },
    { scope: root }
  );

  const celebrate = contextSafe(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(".fb-mascot", { y: 0 }, { y: -80, duration: 0.35, yoyo: true, repeat: 3, ease: "power2.out" });
    gsap.utils.toArray<HTMLElement>(".fb-burst svg").forEach((el, i) => {
      const a = (i / 12) * Math.PI * 2;
      gsap.fromTo(
        el,
        { x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 },
        { x: Math.cos(a) * 220, y: Math.sin(a) * 180, scale: 1, rotate: gsap.utils.random(-180, 180), opacity: 0, duration: 1.4, ease: "expo.out" }
      );
    });
  });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/founder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          source: SOURCE,
          privacy: fd.get("privacy") === "on",
          utm: readUtm(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ kind: "error", message: data.error ?? "Qualcosa non ha funzionato, riprova." });
        return;
      }
      if (!data.alreadyIn) trackLead(SOURCE);
      setStatus({
        kind: "ok",
        title: data.alreadyIn ? "Ci sei già!" : "Congratulazioni!",
        message: data.alreadyIn ? "Sei già in squadra: a breve riceverai tutti gli aggiornamenti di Mèmo." : "Sei in squadra: a breve riceverai tutti gli aggiornamenti di Mèmo.",
      });
      celebrate();
    } catch {
      setStatus({ kind: "error", message: "Connessione assente, riprova tra un attimo." });
    }
  }

  return (
    <section className="founder" id="founder" ref={root}>
      <Swoosh className="fb-bg-swoosh" />
      <div className="container fb-grid">
        <div className="fb-copy">
          {SHOP_OPEN ? (
            <>
              <span className="eyebrow eyebrow--light">Newsletter</span>
              <h2 className="fb-title">
                Unisciti <span className="fb-title-hl">alla squadra.</span>
              </h2>
              <p className="fb-lead">
                Nuovi gusti, offerte e codici sconto: lascia nome, email e cellulare e <strong>sei tra i primi a saperlo</strong>.
              </p>
            </>
          ) : (
            <>
              <span className="eyebrow eyebrow--light">Avvisami al lancio</span>
              <h2 className="fb-title">
                Non perderti <span className="fb-title-hl">il lancio.</span>
              </h2>
              <p className="fb-lead">
                Lo shop di Mèmo apre a breve. Lascia nome, email e cellulare: <strong>ti avvisiamo appena puoi ordinare</strong> le barrette e l'integratore.
              </p>
            </>
          )}

          {status.kind === "ok" ? (
            <div className="fb-success" role="status">
              <strong>{status.title}</strong>
              <p>{status.message}</p>
            </div>
          ) : (
            <form className="fb-form" onSubmit={onSubmit} noValidate>
              <div className="fb-row">
                <label className="field">
                  <span>Nome</span>
                  <input name="name" autoComplete="given-name" required placeholder="Come ti chiami?" />
                </label>
                <label className="field">
                  <span>Email</span>
                  <input name="email" type="email" autoComplete="email" required placeholder="nome@email.it" />
                </label>
              </div>
              {/* Cellulare richiesto (12/11/2026); niente più WhatsApp né consenso separato */}
              <label className="field">
                <span>Cellulare</span>
                <input name="phone" type="tel" autoComplete="tel" inputMode="tel" required placeholder="+39 333 123 4567" />
              </label>
              <label className="check">
                <input type="checkbox" name="privacy" required />
                <span>
                  Ho letto l'<a href={PRIVACY_URL} target="_blank" rel="noopener">informativa privacy</a> e voglio ricevere novità da Mèmo via email, SMS e WhatsApp.
                </span>
              </label>
              <button className="btn btn--white btn--lg" disabled={status.kind === "sending"} data-cursor="Dai!">
                {status.kind === "sending" ? "Un attimo…" : SHOP_OPEN ? "Entra in squadra" : "Avvisami al lancio"} <Arrow className="btn-arrow" />
              </button>
              {status.kind === "error" && (
                <p className="fb-error" role="alert">
                  {status.message}
                </p>
              )}
            </form>
          )}
        </div>

        <div className="fb-visual">
          <div className="fb-boxwrap" aria-hidden>
            <img className="fb-box" src="/img/products/box-misto-ombra.webp" alt="" width={1008} height={818} loading="lazy" />
            {/* bollino come quello "Dolce per natura": scritta in cerchio e monogramma al centro */}
            <div className="fb-sticker">
              <svg viewBox="0 0 200 200">
                <defs>
                  <path id="fb-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
                </defs>
                <text>
                  {/* frase ripetuta due volte: riempie tutto il giro, come "Dolce per natura" */}
                  <textPath href="#fb-circle">PROVA LA BOX COI 4 GUSTI ✦ PROVA LA BOX COI 4 GUSTI ✦ </textPath>
                </text>
              </svg>
              <img src="/img/brand/monogram.png" alt="" width={90} height={90} />
            </div>
            {/* l'elefantino sta davanti alla box, sull'angolo in basso */}
            <img className="fb-mascot" src="/img/brand/mascot.webp" alt="" width={420} height={452} loading="lazy" />
          </div>
          <div className="fb-burst" aria-hidden>
            {Array.from({ length: 12 }).map((_, i) => (
              <Swoosh key={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
