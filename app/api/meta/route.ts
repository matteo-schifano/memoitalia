import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { forwardToBackend } from "@/lib/backend";
import { browserData } from "@/lib/metaServer";

// Copia lato server di ViewContent, AddToCart e InitiateCheckout (11/12/2026): il backend la manda alla
// Conversions API di Meta con lo stesso event_id del Pixel. Solo col consenso marketing, altrimenti niente.
const EVENTS = new Set(["ViewContent", "AddToCart", "InitiateCheckout"]);

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || !EVENTS.has(body.eventName)) return NextResponse.json({ error: "Evento non valido." }, { status: 400 });
  const browser = browserData(req, await cookies());
  if (!browser.consent) return new NextResponse(null, { status: 204 });
  return forwardToBackend(
    "/meta/event/",
    req,
    { eventName: body.eventName, eventId: String(body.eventId ?? "").slice(0, 80), contents: body.contents, value: body.value, browser },
    "Evento non inviato.",
  );
}
