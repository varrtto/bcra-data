import { NextResponse } from "next/server";
import { withCategoria } from "@/lib/classify";
import type { BcraResponse, Entidad } from "@/lib/types";

const BCRA_ENTIDADES_URL = "https://api.bcra.gob.ar/cheques/v1.0/entidades";

export async function GET() {
  try {
    const response = await fetch(BCRA_ENTIDADES_URL, {
      headers: {
        Accept: "application/json",
        "User-Agent": "bcra-data/1.0",
      },
      next: { revalidate: 3600 },
    });

    const payload = (await response.json()) as BcraResponse<Entidad[]>;

    if (!response.ok || payload.status !== 200 || !payload.results) {
      return NextResponse.json(
        {
          error:
            payload.errorMessages?.join(" ") ||
            "No se pudo obtener el listado de entidades.",
        },
        { status: response.status || 502 },
      );
    }

    return NextResponse.json({
      status: 200,
      results: withCategoria(payload.results),
    });
  } catch {
    return NextResponse.json(
      { error: "Error de red al consultar la API del BCRA." },
      { status: 502 },
    );
  }
}
