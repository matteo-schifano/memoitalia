"use client";

import { useEffect } from "react";
import { captureFbclid, captureUtm } from "@/lib/utm";

// Su ogni pagina: se l'indirizzo ha utm_source, utm_medium… li salva (lib/utm.ts)
export default function UtmCapture() {
  useEffect(() => {
    captureUtm();
    captureFbclid();
  }, []);
  return null;
}
