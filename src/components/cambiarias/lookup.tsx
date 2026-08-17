"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { PRINCIPALES_DIVISAS } from "@/lib/cambiarias/types";
import { useCotizacionesQuery, useDivisasQuery, useEvolucionQuery } from "@/lib/query";
import { useCambiariasStore } from "@/store/use-cambiarias-store";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-navy px-3 py-2.5 text-sm text-white outline-none focus:border-celeste/40 focus:ring-4 focus:ring-celeste/10 [color-scheme:dark]";

export function CambiariasLookup() {
  const {
    fecha,
    moneda,
    fechaDesde,
    fechaHasta,
    setFecha,
    setMoneda,
    setFechaDesde,
    setFechaHasta,
  } = useCambiariasStore();
  const { data: divisas = [] } = useDivisasQuery();
  const cotizaciones = useCotizacionesQuery(fecha);
  const evolucion = useEvolucionQuery(moneda, fechaDesde, fechaHasta);

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <h2 className="font-serif text-xl text-white">Consultar cotizaciones</h2>
      <p className="mt-1 text-sm text-slate-400">
        Sin fecha se devuelve la última jornada publicada. La evolución usa el
        código ISO de la moneda.
      </p>

      <form
        className="mt-5 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <label>
          <span className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-slate-400">
            Fecha de cotizaciones
          </span>
          <input
            type="date"
            value={fecha}
            onChange={(event) => setFecha(event.target.value)}
            className={inputClass}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={cotizaciones.isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-celeste px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-[#8BBBE6] disabled:opacity-60"
          >
            {cotizaciones.isFetching ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Cotizaciones
          </button>
          <button
            type="button"
            onClick={() => setFecha("")}
            className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:text-white"
          >
            Última fecha
          </button>
        </div>
      </form>

      <form
        className="mt-6 grid gap-4 border-t border-white/8 pt-5"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <label>
          <span className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-slate-400">
            Moneda (evolución)
          </span>
          <select
            value={moneda}
            onChange={(event) => setMoneda(event.target.value)}
            className={inputClass}
          >
            {(divisas.length
              ? divisas
              : PRINCIPALES_DIVISAS.map((codigo) => ({
                  codigo,
                  denominacion: codigo,
                }))
            ).map((divisa) => (
              <option key={divisa.codigo} value={divisa.codigo}>
                {divisa.codigo} · {divisa.denominacion}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-slate-400">
              Desde
            </span>
            <input
              type="date"
              value={fechaDesde}
              onChange={(event) => setFechaDesde(event.target.value)}
              className={inputClass}
            />
          </label>
          <label>
            <span className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-slate-400">
              Hasta
            </span>
            <input
              type="date"
              value={fechaHasta}
              onChange={(event) => setFechaHasta(event.target.value)}
              className={inputClass}
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={evolucion.isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-celeste px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-[#8BBBE6] disabled:opacity-60"
        >
          {evolucion.isFetching ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Evolución
        </button>
        <div className="flex flex-wrap gap-2">
          {PRINCIPALES_DIVISAS.slice(0, 6).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setMoneda(code)}
              className={`rounded-full border px-3 py-1.5 text-xs transition ${
                moneda === code
                  ? "border-celeste bg-celeste/15 text-white"
                  : "border-white/10 text-slate-300 hover:border-celeste/40 hover:text-white"
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </form>
    </section>
  );
}
