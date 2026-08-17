import { NextResponse } from "next/server";
import { fetchBcra } from "@/lib/bcra";
import type {
  ChequesRechazadosResult,
  DeudasResult,
  HistoricasResult,
} from "@/lib/deudores/types";

const BASE = "https://api.bcra.gob.ar/centraldedeudores/v1.0";

type RouteContext = {
  params: Promise<{ identificacion: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { identificacion } = await context.params;
  const digits = identificacion.replace(/\D/g, "");

  if (!/^\d{11}$/.test(digits)) {
    return NextResponse.json(
      { error: "Parámetro erróneo: ingresar 11 dígitos para realizar la consulta." },
      { status: 400 },
    );
  }

  const [deudas, historicas, cheques] = await Promise.all([
    fetchBcra<DeudasResult>(`${BASE}/Deudas/${digits}`, { cache: "no-store" }),
    fetchBcra<HistoricasResult>(`${BASE}/Deudas/Historicas/${digits}`, {
      cache: "no-store",
    }),
    fetchBcra<ChequesRechazadosResult>(
      `${BASE}/Deudas/ChequesRechazados/${digits}`,
      { cache: "no-store" },
    ),
  ]);

  const deudasData = deudas.payload?.results ?? null;
  const historicasData = historicas.payload?.results ?? null;
  const chequesData = cheques.payload?.results ?? null;

  if (!deudasData && !historicasData && !chequesData) {
    return NextResponse.json(
      {
        error:
          deudas.error ||
          historicas.error ||
          cheques.error ||
          "No se encontró datos para la identificación ingresada.",
      },
      { status: deudas.status === 400 ? 400 : 404 },
    );
  }

  return NextResponse.json({
    identificacion: Number(digits),
    denominacion:
      deudasData?.denominacion ||
      historicasData?.denominacion ||
      chequesData?.denominacion ||
      digits,
    deudas: deudasData,
    historicas: historicasData,
    chequesRechazados: chequesData,
    errors: {
      deudas: deudasData ? undefined : deudas.error,
      historicas: historicasData ? undefined : historicas.error,
      chequesRechazados: chequesData ? undefined : cheques.error,
    },
  });
}
