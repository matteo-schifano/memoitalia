// Da dove arriva il visitatore (4/12/2026): i parametri UTM della prima pagina vista restano salvati
// e vanno col modulo «Avvisami al lancio», così l'automazione YouRang distingue ADV e Organico.
// Sempre in sessionStorage (dura finché la scheda è aperta); in più un cookie di 30 giorni,
// solo se nel banner di iubenda c'è il consenso a misurazione (4) o marketing (5).
export type Utm = { source?: string; medium?: string; campaign?: string; content?: string };

const KEYS = ["source", "medium", "campaign", "content"] as const;
const NAME = "memo-utm";
const DAYS = 30;

function consentGiven(): boolean {
  const match = document.cookie.match(/(?:^|;\s*)_iub_cs-[^=]+=([^;]+)/);
  if (!match) return false;
  try {
    const p = JSON.parse(decodeURIComponent(match[1]))?.purposes ?? {};
    return p["4"] === true || p["5"] === true;
  } catch {
    return false;
  }
}

function fromUrl(): Utm | null {
  const params = new URLSearchParams(window.location.search);
  const utm: Utm = {};
  for (const k of KEYS) {
    const v = params.get(`utm_${k}`)?.trim().slice(0, 100);
    if (v) utm[k] = v;
  }
  return Object.keys(utm).length ? utm : null;
}

function parse(raw: string | null | undefined): Utm | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    return data && typeof data === "object" ? data : null;
  } catch {
    return null;
  }
}

/** Salva gli UTM dell'indirizzo, se ci sono (gli ultimi vincono). */
export function captureUtm() {
  if (typeof window === "undefined") return;
  const utm = fromUrl();
  if (!utm) return;
  const raw = JSON.stringify(utm);
  try {
    sessionStorage.setItem(NAME, raw);
  } catch {}
  if (consentGiven()) {
    document.cookie = `${NAME}=${encodeURIComponent(raw)}; Max-Age=${DAYS * 86400}; Path=/; SameSite=Lax; Secure`;
  }
}

/** Gli UTM da mandare col modulo: indirizzo attuale, poi questa visita, poi il cookie. */
export function readUtm(): Utm {
  if (typeof window === "undefined") return {};
  captureUtm();
  let saved: Utm | null = null;
  try {
    saved = parse(sessionStorage.getItem(NAME));
  } catch {}
  if (!saved) {
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${NAME}=([^;]+)`));
    saved = parse(match ? decodeURIComponent(match[1]) : null);
  }
  const utm: Utm = {};
  for (const k of KEYS) if (typeof saved?.[k] === "string") utm[k] = saved[k]!.slice(0, 100);
  return utm;
}

// ---- fbclid per Meta (11/12/2026) ----
// Chi arriva da un annuncio Meta ha ?fbclid=… nell'indirizzo. Lo teniamo in sessionStorage (niente cookie senza
// consenso); appena c'è il consenso marketing Tracking.tsx scrive il cookie _fbc nel formato di Meta
// (fb.1.<millisecondi>.<fbclid>), così lo leggono il Pixel e il server per la Conversions API.
const FBCLID = "memo-fbclid";

export function captureFbclid() {
  if (typeof window === "undefined") return;
  const fbclid = new URLSearchParams(window.location.search).get("fbclid")?.trim().slice(0, 200);
  if (!fbclid) return;
  try {
    sessionStorage.setItem(FBCLID, JSON.stringify({ fbclid, at: Date.now() }));
  } catch {}
}

/** Con il consenso marketing: scrive _fbc se manca e l'fbclid della visita è salvato. */
export function writeFbcCookie() {
  if (typeof window === "undefined") return;
  captureFbclid();
  let saved: { fbclid?: string; at?: number } | null = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(FBCLID) ?? "null");
  } catch {}
  if (!saved?.fbclid) return;
  const current = document.cookie.match(/(?:^|;\s*)_fbc=([^;]+)/)?.[1];
  if (current && current.endsWith(`.${saved.fbclid}`)) return;
  const host = window.location.hostname;
  const domain = host === "memoitalia.it" || host.endsWith(".memoitalia.it") ? "; Domain=.memoitalia.it" : "";
  document.cookie = `_fbc=fb.1.${saved.at ?? Date.now()}.${saved.fbclid}; Max-Age=${90 * 86400}; Path=/; SameSite=Lax${domain}${location.protocol === "https:" ? "; Secure" : ""}`;
}
