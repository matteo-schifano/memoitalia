// Dati del browser per la Conversions API di Meta (11/12/2026), letti dal server del sito.
// Il consenso è quello del banner di iubenda (finalità 5 «Marketing»): senza, il backend non manda nulla a Meta.
// IP e user agent vengono dalla richiesta, _fbp e _fbc sono i cookie del Pixel (ci sono solo col consenso).
type CookieJar = { get(name: string): { value: string } | undefined; getAll(): { name: string; value: string }[] };

export type BrowserData = { consent: boolean; ip: string; userAgent: string; fbp: string; fbc: string; url: string };

function marketingConsent(jar: CookieJar): boolean {
  const cookie = jar.getAll().find((c) => c.name.startsWith("_iub_cs-"));
  if (!cookie) return false;
  try {
    return JSON.parse(decodeURIComponent(cookie.value))?.purposes?.["5"] === true;
  } catch {
    return false;
  }
}

export function browserData(req: Request, jar: CookieJar): BrowserData {
  const consent = marketingConsent(jar);
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  return {
    consent,
    ip: consent ? ip.slice(0, 64) : "",
    userAgent: consent ? (req.headers.get("user-agent") ?? "").slice(0, 512) : "",
    fbp: consent ? (jar.get("_fbp")?.value ?? "").slice(0, 255) : "",
    fbc: consent ? (jar.get("_fbc")?.value ?? "").slice(0, 255) : "",
    url: (req.headers.get("referer") ?? "").slice(0, 500),
  };
}
