"use client";

import { CATEGORY_COLORS } from "@/lib/classify";
import { useEntidadesQuery } from "@/lib/query";
import { useChequesStore } from "@/store/use-cheques-store";

export function EntidadesTable() {
  const { data: entidades = [] } = useEntidadesQuery();
  const { entidadSearch, setSelectedCodigoEntidad, setEntidadSearch } =
    useChequesStore();

  const query = entidadSearch.trim().toLowerCase();
  const rows = entidades.filter(
    (item) =>
      !query ||
      item.denominacion.toLowerCase().includes(query) ||
      String(item.codigoEntidad).includes(query) ||
      item.categoria.toLowerCase().includes(query),
  );

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl text-white">Entidades financieras</h2>
          <p className="mt-1 text-sm text-slate-400">
            {rows.length} de {entidades.length} entidades del endpoint{" "}
            <code className="text-celeste">/cheques/v1.0/entidades</code>
          </p>
        </div>
      </div>
      <div className="max-h-[420px] overflow-auto rounded-xl border border-white/8">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-[#152033] text-xs uppercase tracking-[0.14em] text-slate-400">
            <tr>
              <th className="px-3 py-2.5 font-medium">Código</th>
              <th className="px-3 py-2.5 font-medium">Denominación</th>
              <th className="px-3 py-2.5 font-medium">Categoría</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((entidad) => (
              <tr
                key={entidad.codigoEntidad}
                className="cursor-pointer border-t border-white/6 text-slate-200 hover:bg-white/4"
                onClick={() => {
                  setSelectedCodigoEntidad(entidad.codigoEntidad);
                  setEntidadSearch(entidad.denominacion);
                }}
              >
                <td className="px-3 py-2 font-mono text-xs text-celeste">
                  {entidad.codigoEntidad}
                </td>
                <td className="px-3 py-2">{entidad.denominacion}</td>
                <td className="px-3 py-2">
                  <span
                    className="inline-flex items-center gap-2 text-xs"
                    style={{ color: CATEGORY_COLORS[entidad.categoria] }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: CATEGORY_COLORS[entidad.categoria] }}
                    />
                    {entidad.categoria}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
