import { NextResponse } from "next/server";
import type { BcraResponse, ChequeDenunciado } from "@/lib/types";

type RouteContext = {
  params: Promise<{
    codigoEntidad: string;
    numeroCheque: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { codigoEntidad, numeroCheque } = await context.params;

  if (!/^\d+$/.test(codigoEntidad) || !/^\d+$/.test(numeroCheque)) {
    return NextResponse.json(
      { error: "Validar formato de los parámetros enviados." },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(
      `https://api.bcra.gob.ar/cheques/v1.0/denunciados/${codigoEntidad}/${numeroCheque}`,
      {
        headers: {
          Accept: "application/json",
          "User-Agent": "bcra-data/1.0",
        },
        cache: "no-store",
      },
    );

    const payload = (await response.json()) as BcraResponse<ChequeDenunciado>;
    const message = payload.errorMessages?.join(" ");

    if (!response.ok || payload.status !== 200 || !payload.results) {
      return NextResponse.json(
        {
          error:
            message ||
            (payload.status === 404
              ? "Entidad informada inexistente."
              : "No se pudo consultar el cheque."),
        },
        { status: response.status || payload.status || 502 },
      );
    }

    return NextResponse.json({
      status: 200,
      results: payload.results,
    });
  } catch {
    return NextResponse.json(
      { error: "Error de red al consultar la API del BCRA." },
      { status: 502 },
    );
  }
}
