import { NextResponse } from "next/server";
import { fetchBcra } from "@/lib/bcra";
import type { VariableMonetaria } from "@/lib/variables/types";

const BASE = "https://api.bcra.gob.ar/estadisticas/v4.0/Monetarias";
const PAGE_SIZE = 1000;

export async function GET(request: Request) {
  const search = new URL(request.url).searchParams;
  const query = new URLSearchParams();

  for (const key of [
    "idVariable",
    "categoria",
    "tipoSerie",
    "periodicidad",
    "unidadExpresion",
    "moneda",
  ]) {
    const value = search.get(key)?.trim();
    if (value) query.set(key, value);
  }

  try {
    const results: VariableMonetaria[] = [];
    let offset = 0;

    while (offset < 20_000) {
      const pageQuery = new URLSearchParams(query);
      pageQuery.set("limit", String(PAGE_SIZE));
      pageQuery.set("offset", String(offset));

      const { payload, error, status } = await fetchBcra<VariableMonetaria[]>(
        `${BASE}?${pageQuery.toString()}`,
        {
          headers: { "Accept-Language": "es-AR" },
          next: { revalidate: 3600 },
        },
      );

      if (error || !payload?.results) {
        if (results.length > 0) break;
        return NextResponse.json(
          { error: error || "No se pudo obtener el catálogo de variables." },
          { status: status || 502 },
        );
      }

      results.push(...payload.results);
      if (payload.results.length < PAGE_SIZE) break;
      offset += PAGE_SIZE;
    }

    return NextResponse.json({
      status: 200,
      count: results.length,
      results,
    });
  } catch {
    return NextResponse.json(
      { error: "Error de red al consultar la API del BCRA." },
      { status: 502 },
    );
  }
}
