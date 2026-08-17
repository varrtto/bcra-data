"use client";

import { useMemo, useState } from "react";
import { formatDateAR, formatNumber } from "@/lib/bcra";
import { numericField, productoBySlug } from "@/lib/transparencia/types";
import { useProductosQuery } from "@/lib/query";
import { useTransparenciaStore } from "@/store/use-transparencia-store";

export function ProductosTable() {
  const { producto, codigoEntidad } = useTransparenciaStore();
  const { data: items = [] } = useProductosQuery(producto, codigoEntidad);
  const config = productoBySlug(producto);
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items.filter((item) => {
      if (!term) return true;
      return (
        item.descripcionEntidad.toLowerCase().includes(term) ||
        String(item.codigoEntidad).includes(term) ||
        String(item.nombreCompleto ?? "").toLowerCase().includes(term) ||
        String(item.nombreCorto ?? "").toLowerCase().includes(term)
      );
    });
  }, [items, query]);

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-xl text-white">
            {config?.title ?? "Productos"}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {rows.length} registros · endpoint{" "}
            <code className="text-celeste">
              /transparencia/v1.0/{config?.path}
            </code>
          </p>
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filtrar por banco o nombre"
          className="w-full rounded-xl border border-white/10 bg-navy px-3 py-2 text-sm text-white outline-none focus:border-celeste/40 sm:w-64"
        />
      </div>
      {rows.length === 0 ? (
        <p className="rounded-xl bg-white/4 px-4 py-3 text-sm text-slate-400">
          Sin productos para mostrar.
        </p>
      ) : (
        <div className="max-h-[480px] overflow-auto rounded-xl border border-white/8">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="sticky top-0 bg-[#152033] text-xs uppercase tracking-[0.14em] text-slate-400">
              <tr>
                <th className="px-3 py-2.5 font-medium">Entidad</th>
                <th className="px-3 py-2.5 font-medium">Producto</th>
                {config?.rateKey ? (
                  <th className="px-3 py-2.5 font-medium">{config.rateLabel}</th>
                ) : (
                  <th className="px-3 py-2.5 font-medium">Diligencia</th>
                )}
                <th className="px-3 py-2.5 font-medium">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 200).map((row, index) => {
                const rate = numericField(row, config?.rateKey);
                return (
                  <tr
                    key={`${row.codigoEntidad}-${row.nombreCorto}-${index}`}
                    className="border-t border-white/6 text-slate-200"
                  >
                    <td className="px-3 py-2">
                      <span className="block">{row.descripcionEntidad}</span>
                      <span className="font-mono text-xs text-celeste">
                        {row.codigoEntidad}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      {row.nombreCompleto || row.nombreCorto || "Caja de ahorro"}
                    </td>
                    <td className="px-3 py-2 font-mono text-xs">
                      {config?.rateKey
                        ? rate == null
                          ? "—"
                          : formatNumber(rate, 2)
                        : String(row.procesoSimplificadoDebidaDiligencia ?? "—")}
                    </td>
                    <td className="px-3 py-2 text-slate-400">
                      {formatDateAR(row.fechaInformacion)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {rows.length > 200 ? (
        <p className="mt-3 text-xs text-slate-500">
          Se muestran 200 filas. Usá el filtro para acotar.
        </p>
      ) : null}
    </section>
  );
}
