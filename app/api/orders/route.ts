import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { forwardToBackend } from "@/lib/backend";
import { privateCheckout } from "@/lib/shop";
import { browserData } from "@/lib/metaServer";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 });
  // cassa privata (20/11/2026): il segreto per il backend lo aggiunge solo il server, e solo ai browser col link giusto
  const jar = await cookies();
  const access = privateCheckout(jar);
  const method = body.paymentMethod;
  const allowed = method === "prova" ? access.test : method === "contrassegno" ? access.cod : true;
  if (!allowed) return NextResponse.json({ error: "Metodo di pagamento non disponibile." }, { status: 422 });
  // dati del browser per il Purchase che il backend manda a Meta (11/12/2026): li legge il server, non il browser
  body.browser = browserData(req, jar);
  return forwardToBackend(
    "/orders/",
    req,
    body,
    "Non siamo riusciti a registrare l'ordine: riprova tra poco, nulla è stato addebitato.",
    method === "prova" || method === "contrassegno" ? { "X-Memo-Private": access.secret } : {},
  );
}
