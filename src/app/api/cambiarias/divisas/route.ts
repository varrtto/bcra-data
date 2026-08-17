import { NextResponse } from "next/server";
import { fetchBcra } from "@/lib/bcra";
import type { Divisa } from "@/lib/cambiarias/types";

export async function GET() {
  const { status, payload, error } = await fetchBcra<Divisa[]>(
    "https://api.bcra.gob.ar/estadisticascambiarias/v1.0/Maestros/Divisas",
    { next: { revalidate: 3600 } },
  );

  if (error || !payload?.results) {
    return NextResponse.json(
      { error: error || "No se pudo obtener el maestro de divisas." },
      { status: status || 502 },
    );
  }

  const seen = new Set<string>();
  const results = payload.results.filter((divisa) => {
    if (seen.has(divisa.codigo)) return false;
    seen.add(divisa.codigo);
    return true;
  });

  return NextResponse.json({ status: 200, results });
}
