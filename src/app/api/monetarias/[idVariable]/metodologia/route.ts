import { NextResponse } from "next/server";
import { fetchBcra } from "@/lib/bcra";
import type { Metodologia } from "@/lib/variables/types";

type RouteContext = {
  params: Promise<{ idVariable: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { idVariable } = await context.params;
  if (!/^\d+$/.test(idVariable)) {
    return NextResponse.json(
      { error: "Parámetro erróneo: idVariable debe ser numérico." },
      { status: 400 },
    );
  }

  const { payload, error, status } = await fetchBcra<Metodologia[]>(
    `https://api.bcra.gob.ar/estadisticas/v4.0/Metodologia/${idVariable}`,
    { next: { revalidate: 86400 } },
  );

  if (error || !payload?.results) {
    return NextResponse.json(
      { error: error || "No se encontró metodología para la variable." },
      { status: status || 404 },
    );
  }

  return NextResponse.json({
    status: 200,
    results: payload.results,
  });
}
