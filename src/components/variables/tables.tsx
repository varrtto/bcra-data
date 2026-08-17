"use client";

import { useMemo, useState } from "react";
import { formatDateAR, formatNumber } from "@/lib/bcra";
import { PERIODICIDAD_LABEL } from "@/lib/variables/types";
import { useVariablesQuery } from "@/lib/query";
import { useVariablesStore } from "@/store/use-variables-store";

export function PrincipalesTable() {
  const { data: variables = [] } = useVariablesQuery();
  const { selectedId, setSelectedId } = useVariablesStore();
  const rows = variables.filter(
    (item) => item.categoria === "Principales Variables",
  );

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <h2 className="font-serif text-xl text-white">Principales variables</h2>
      <p className="mt-1 text-sm text-slate-400">
        Último valor informado del grupo destacado del BCRA. Clic para ver la
        serie.
      </p>
      {rows.length === 0 ? (
        <p className="mt-4 rounded-xl bg-white/4 px-4 py-3 text-sm text-slate-400">
          Todavía no se cargó el catálogo.
        </p>
      ) : (
        <div className="mt-4 max-h-[420px] overflow-auto rounded-xl border border-white/8">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="sticky top-0 bg-[#152033] text-xs uppercase tracking-[0.14em] text-slate-400">
              <tr>
                <th className="px-3 py-2.5 font-medium">Id</th>
                <th className="px-3 py-2.5 font-medium">Descripción</th>
                <th className="px-3 py-2.5 font-medium">Valor</th>
                <th className="px-3 py-2.5 font-medium">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.idVariable}
                  className={`cursor-pointer border-t border-white/6 text-slate-200 hover:bg-white/4 ${
                    selectedId === row.idVariable ? "bg-celeste/10" : ""
                  }`}
                  onClick={() => setSelectedId(row.idVariable)}
                >
                  <td className="px-3 py-2 font-mono text-xs text-celeste">
                    {row.idVariable}
                  </td>
                  <td className="px-3 py-2">{row.descripcion}</td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {formatNumber(row.ultValorInformado)}
                  </td>
                  <td className="px-3 py-2 text-slate-400">
                    {formatDateAR(row.ultFechaInformada)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function CatalogoTable() {
  const { data: variables = [] } = useVariablesQuery();
  const { categoria, periodicidad, selectedId, setSelectedId } =
    useVariablesStore();
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return variables.filter((item) => {
      if (categoria && item.categoria !== categoria) return false;
      if (periodicidad === "T" || periodicidad === "Q") {
        if (item.periodicidad !== "T" && item.periodicidad !== "Q") return false;
      } else if (periodicidad && item.periodicidad !== periodicidad) {
        return false;
      }
      if (!term) return true;
      return (
        item.descripcion.toLowerCase().includes(term) ||
        String(item.idVariable).includes(term) ||
        item.categoria.toLowerCase().includes(term)
      );
    });
  }, [variables, query, categoria, periodicidad]);

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-xl text-white">Catálogo monetario</h2>
          <p className="mt-1 text-sm text-slate-400">
            {rows.length} de {variables.length} series · endpoint{" "}
            <code className="text-celeste">/estadisticas/v4.0/Monetarias</code>
          </p>
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filtrar catálogo"
          className="w-full rounded-xl border border-white/10 bg-navy px-3 py-2 text-sm text-white outline-none focus:border-celeste/40 sm:w-64"
        />
      </div>
      <div className="max-h-[480px] overflow-auto rounded-xl border border-white/8">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="sticky top-0 bg-[#152033] text-xs uppercase tracking-[0.14em] text-slate-400">
            <tr>
              <th className="px-3 py-2.5 font-medium">Id</th>
              <th className="px-3 py-2.5 font-medium">Descripción</th>
              <th className="px-3 py-2.5 font-medium">Categoría</th>
              <th className="px-3 py-2.5 font-medium">Período</th>
              <th className="px-3 py-2.5 font-medium">Último</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, 200).map((row) => (
              <tr
                key={row.idVariable}
                className={`cursor-pointer border-t border-white/6 text-slate-200 hover:bg-white/4 ${
                  selectedId === row.idVariable ? "bg-celeste/10" : ""
                }`}
                  onClick={() => setSelectedId(row.idVariable)}
              >
                <td className="px-3 py-2 font-mono text-xs text-celeste">
                  {row.idVariable}
                </td>
                <td className="px-3 py-2">{row.descripcion}</td>
                <td className="px-3 py-2 text-slate-400">{row.categoria}</td>
                <td className="px-3 py-2">
                  {PERIODICIDAD_LABEL[row.periodicidad] ?? row.periodicidad}
                </td>
                <td className="px-3 py-2 font-mono text-xs">
                  {formatNumber(row.ultValorInformado)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > 200 ? (
        <p className="mt-3 text-xs text-slate-500">
          Se muestran 200 filas. Refiná el filtro para acotar el listado.
        </p>
      ) : null}
    </section>
  );
}
