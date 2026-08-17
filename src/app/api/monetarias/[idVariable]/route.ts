import { NextResponse } from "next/server";
import { fetchBcra, ISO_DATE } from "@/lib/bcra";
import type { SeriePunto } from "@/lib/variables/types";

type RouteContext = {
  params: Promise<{ idVariable: string }>;
};

type SeriePayload = {
  idVariable: number;
  detalle: SeriePunto[];
};

export async function GET(request: Request, context: RouteContext) {
  const { idVariable } = await context.params;
  if (!/^\d+$/.test(idVariable)) {
    return NextResponse.json(
      { error: "Parámetro erróneo: idVariable debe ser numérico." },
      { status: 400 },
    );
  }

  const search = new URL(request.url).searchParams;
  const desde = search.get("desde")?.trim() ?? "";
  const hasta = search.get("hasta")?.trim() ?? "";

  if ((desde && !ISO_DATE.test(desde)) || (hasta && !ISO_DATE.test(hasta))) {
    return NextResponse.json(
      { error: "Parámetro erróneo: las fechas deben tener formato yyyy-MM-dd." },
      { status: 400 },
    );
  }

  if (desde && hasta && desde > hasta) {
    return NextResponse.json(
      { error: "Parámetro erróneo: la fecha desde no puede ser mayor a la fecha hasta." },
      { status: 400 },
    );
  }

  const query = new URLSearchParams();
  if (desde) query.set("desde", desde);
  if (hasta) query.set("hasta", hasta);
  query.set("limit", "3000");

  const { payload, error, status } = await fetchBcra<SeriePayload[]>(
    `https://api.bcra.gob.ar/estadisticas/v4.0/Monetarias/${idVariable}?${query.toString()}`,
    { cache: "no-store" },
  );

  if (error || !payload?.results?.[0]) {
    return NextResponse.json(
      { error: error || "No se pudo obtener la serie de la variable." },
      { status: status || 502 },
    );
  }

  const first = payload.results[0];
  const detalle = [...(first.detalle ?? [])].sort((a, b) =>
    a.fecha.localeCompare(b.fecha),
  );

  return NextResponse.json({
    status: 200,
    idVariable: first.idVariable,
    count: payload.metadata?.resultset?.count ?? detalle.length,
    detalle,
  });
}
