"use client";

import { useEffect, useRef, useState } from "react";
import { getProduct } from "@/lib/catalog";
import { Arrow, Star } from "./ui";

// Hero dopo il lancio (shop aperto a tutti), al posto del conto alla rovescia.
// 24/11/2026, «più effetto wow»: la hero diventa il palco dei gusti. Il gusto scelto colora tutta la hero
// (sfondo, onda, scritte: stili .hero[data-flavor] in globals.css), la sua barretta esce dal mazzo e il nome
// compare gigante lettera per lettera. I gusti girano da soli finché il visitatore non ne sceglie uno.
// Niente scritta sopra il titolo (24/11/2026): «Fischio d'inizio: lo shop è aperto» non piaceva; provato e tolto anche il fischietto all'ingresso.

const FLAVORS = ["golosa", "cocco", "arachide", "gianduia"] as const;
type Flavor = (typeof FLAVORS)[number];
const ROTATE_MS = 3200;

export default function HeroOpen() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Flavor>("golosa");
  const [auto, setAuto] = useState(true);

  // il colore e la barretta in primo piano stanno nella sezione .hero (sfondo e mazzo sono in Hero.tsx)
  useEffect(() => {
    const hero = root.current?.closest<HTMLElement>(".hero");
    if (hero) hero.dataset.flavor = active;
  }, [active]);

  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setActive((f) => FLAVORS[(FLAVORS.indexOf(f) + 1) % FLAVORS.length]), ROTATE_MS);
    return () => window.clearInterval(t);
  }, [auto]);

  const choose = (f: Flavor) => {
    setAuto(false);
    setActive(f);
  };

  const product = getProduct(active);
  const name = product?.name ?? "";

  return (
    <div className="ho" ref={root}>
      <p className="hero-launch-title">Scegli il tuo gusto</p>
      <p className="ho-name">
        <span className="sr-only">{name}</span>
        <span className="ho-name-word" key={active} aria-hidden>
          {Array.from(name).map((ch, i) => (
            <span className="ho-name-char" style={{ "--i": i } as React.CSSProperties} key={i} aria-hidden>
              {ch}
            </span>
          ))}
        </span>
      </p>
      <p className="ho-tagline" key={`t-${active}`}>
        {product?.tagline}
      </p>
      <div className="ho-chips" role="group" aria-label="Gusti">
        {FLAVORS.map((f) => (
          <button
            key={f}
            type="button"
            className={`ho-chip ho-chip--${f} ${f === active ? "is-active" : ""}`}
            aria-pressed={f === active}
            onClick={() => choose(f)}
            onPointerEnter={(e) => e.pointerType === "mouse" && choose(f)}
            data-cursor="Scegli"
          >
            {getProduct(f)?.name}
          </button>
        ))}
      </div>
      <div className="ho-ctas">
        <a href={`/shop/barrette#${active}`} className="btn btn--white btn--lg hero-launch-cta" data-cursor="Shop">
          Prendi {/^[aeiou]/i.test(name) ? "l'" : "la "}{name} <Arrow className="btn-arrow" />
        </a>
        <a href="/shop" className="hero-link" data-cursor="Shop">
          Tutto lo shop <Arrow className="btn-arrow" />
        </a>
      </div>
      <ul className="hero-tags">
        <li>
          <Star className="tag-star" /> Senza glutine
        </li>
        <li>
          <Star className="tag-star" /> Senza lattosio
        </li>
      </ul>
    </div>
  );
}
