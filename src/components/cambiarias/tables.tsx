"use client";

import { useMemo, useState } from "react";
import { formatDateAR, formatRate } from "@/lib/bcra";
import { useCotizacionesQuery, useDivisasQuery } from "@/lib/query";
import { useCambiariasStore } from "@/store/use-cambiarias-store";

export function CotizacionesTable() {
  const fecha = useCambiariasStore((state) => state.fecha);
  const { data: cotizacion } = useCotizacionesQuery(fecha);
  const [query, setQuery] = useState("");
  const rows = useMemo(() => {
    const detalle = cotizacion?.detalle ?? [];
    const term = query.trim().toLowerCase();
    return detalle.filter(
      (item) =>
        !term ||
        item.codigoMoneda.toLowerCase().includes(term) ||
        item.descripcion.toLowerCase().includes(term),
    );
  }, [cotizacion, query]);

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-xl text-white">Cotizaciones del día</h2>
          <p className="mt-1 text-sm text-slate-400">
            {cotizacion?.fecha
              ? formatDateAR(cotizacion.fecha)
              : "Todavía no hay una jornada cargada."}{" "}
            · {rows.length} filas
          </p>
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filtrar por código o nombre"
          className="w-full rounded-xl border border-white/10 bg-navy px-3 py-2 text-sm text-white outline-none focus:border-celeste/40 sm:w-64"
        />
      </div>
      {rows.length === 0 ? (
        <p className="rounded-xl bg-white/4 px-4 py-3 text-sm text-slate-400">
          Sin cotizaciones para mostrar.
        </p>
      ) : (
        <div className="max-h-[420px] overflow-auto rounded-xl border border-white/8">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="sticky top-0 bg-[#152033] text-xs uppercase tracking-[0.14em] text-slate-400">
              <tr>
                <th className="px-3 py-2.5 font-medium">Código</th>
                <th className="px-3 py-2.5 font-medium">Denominación</th>
                <th className="px-3 py-2.5 font-medium">Cotización $</th>
                <th className="px-3 py-2.5 font-medium">Pase USD</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.codigoMoneda}
                  className="border-t border-white/6 text-slate-200"
                >
                  <td className="px-3 py-2 font-mono text-xs text-celeste">
                    {row.codigoMoneda}
                  </td>
                  <td className="px-3 py-2">{row.descripcion}</td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {formatRate(row.tipoCotizacion, 6)}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {formatRate(row.tipoPase, 6)}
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

export function DivisasTable() {
  const { data: divisas = [] } = useDivisasQuery();
  const setMoneda = useCambiariasStore((state) => state.setMoneda);

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <h2 className="font-serif text-xl text-white">Maestro de divisas</h2>
      <p className="mt-1 text-sm text-slate-400">
        {divisas.length} códigos ISO del endpoint{" "}
        <code className="text-celeste">/Maestros/Divisas</code>
      </p>
      <div className="mt-4 max-h-[320px] overflow-auto rounded-xl border border-white/8">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-[#152033] text-xs uppercase tracking-[0.14em] text-slate-400">
            <tr>
              <th className="px-3 py-2.5 font-medium">Código</th>
              <th className="px-3 py-2.5 font-medium">Denominación</th>
            </tr>
          </thead>
          <tbody>
            {divisas.map((divisa) => (
              <tr
                key={divisa.codigo}
                className="cursor-pointer border-t border-white/6 text-slate-200 hover:bg-white/4"
                onClick={() => setMoneda(divisa.codigo)}
              >
                <td className="px-3 py-2 font-mono text-xs text-celeste">
                  {divisa.codigo}
                </td>
                <td className="px-3 py-2">{divisa.denominacion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
