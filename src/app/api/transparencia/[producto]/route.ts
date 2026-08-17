import { NextResponse } from "next/server";
import { fetchBcra } from "@/lib/bcra";
import { productoBySlug, type ProductoItem } from "@/lib/transparencia/types";

type RouteContext = {
  params: Promise<{ producto: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const { producto } = await context.params;
  const config = productoBySlug(producto);

  if (!config) {
    return NextResponse.json(
      { error: "Producto inválido." },
      { status: 400 },
    );
  }

  const codigo = new URL(request.url).searchParams.get("codigoEntidad")?.trim() ?? "";
  if (codigo && !/^\d+$/.test(codigo)) {
    return NextResponse.json(
      { error: "codigoEntidad debe ser numérico." },
      { status: 400 },
    );
  }

  const query = codigo ? `?codigoEntidad=${codigo}` : "";
  const { payload, error, status } = await fetchBcra<ProductoItem[]>(
    `https://api.bcra.gob.ar/transparencia/v1.0/${config.path}${query}`,
    { next: { revalidate: 1800 } },
  );

  if (status === 404) {
    return NextResponse.json({ status: 200, results: [] });
  }

  if (error || !payload?.results) {
    return NextResponse.json(
      { error: error || "No se pudo consultar el Régimen de Transparencia." },
      { status: status || 502 },
    );
  }

  return NextResponse.json({
    status: 200,
    count: payload.results.length,
    results: payload.results,
  });
}
