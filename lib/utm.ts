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
