import { NextResponse } from "next/server";
import { fetchBcra, ISO_DATE } from "@/lib/bcra";
import type { CotizacionesResult } from "@/lib/cambiarias/types";

export async function GET(request: Request) {
  const fecha = new URL(request.url).searchParams.get("fecha")?.trim() ?? "";

  if (fecha && !ISO_DATE.test(fecha)) {
    return NextResponse.json(
      { error: "Parámetro erróneo: la fecha debe tener formato yyyy-MM-dd." },
      { status: 400 },
    );
  }

  const url = fecha
    ? `https://api.bcra.gob.ar/estadisticascambiarias/v1.0/Cotizaciones?fecha=${fecha}`
    : "https://api.bcra.gob.ar/estadisticascambiarias/v1.0/Cotizaciones";

  const { status, payload, error } = await fetchBcra<CotizacionesResult>(url, {
    cache: "no-store",
  });

  if (error || !payload?.results) {
    return NextResponse.json(
      { error: error || "No se pudieron obtener las cotizaciones." },
      { status: status || 502 },
    );
  }

  return NextResponse.json({ status: 200, results: payload.results });
}
