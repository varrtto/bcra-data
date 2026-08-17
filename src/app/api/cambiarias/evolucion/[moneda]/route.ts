import { NextResponse } from "next/server";
import { fetchBcra, ISO_DATE } from "@/lib/bcra";
import type { EvolucionPunto } from "@/lib/cambiarias/types";

type RouteContext = {
  params: Promise<{ moneda: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const { moneda } = await context.params;
  const code = moneda.trim().toUpperCase();

  if (!/^[A-Z]{3}$/.test(code)) {
    return NextResponse.json(
      { error: "Parámetro erróneo: la moneda debe ser un código ISO de 3 letras." },
      { status: 400 },
    );
  }

  const search = new URL(request.url).searchParams;
  const fechaDesde = search.get("fechadesde")?.trim() ?? "";
  const fechaHasta = search.get("fechahasta")?.trim() ?? "";

  if ((fechaDesde && !ISO_DATE.test(fechaDesde)) || (fechaHasta && !ISO_DATE.test(fechaHasta))) {
    return NextResponse.json(
      { error: "Parámetro erróneo: las fechas deben tener formato yyyy-MM-dd." },
      { status: 400 },
    );
  }

  if (fechaDesde && fechaHasta && fechaDesde > fechaHasta) {
    return NextResponse.json(
      { error: "Parámetro erróneo: la fecha desde no puede ser mayor a la fecha hasta." },
      { status: 400 },
    );
  }

  const query = new URLSearchParams();
  if (fechaDesde) query.set("fechadesde", fechaDesde);
  if (fechaHasta) query.set("fechahasta", fechaHasta);
  query.set("limit", "1000");

  const { status, payload, error } = await fetchBcra<EvolucionPunto[]>(
    `https://api.bcra.gob.ar/estadisticascambiarias/v1.0/Cotizaciones/${code}?${query.toString()}`,
    { cache: "no-store" },
  );

  if (error || payload?.results == null) {
    return NextResponse.json(
      { error: error || "No se pudo obtener la evolución de la moneda." },
      { status: status || 502 },
    );
  }

  const results = [...payload.results].sort((a, b) => a.fecha.localeCompare(b.fecha));

  return NextResponse.json({
    status: 200,
    count: payload.metadata?.resultset?.count ?? results.length,
    results,
  });
}
