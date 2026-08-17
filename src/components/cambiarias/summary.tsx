"use client";

import { AlertCircle } from "lucide-react";
import { formatDateAR, formatRate } from "@/lib/bcra";
import { useCotizacionesQuery, useDivisasQuery, useEvolucionQuery } from "@/lib/query";
import { useCambiariasStore } from "@/store/use-cambiarias-store";

export function CambiariasSummary() {
  const { fecha, moneda, fechaDesde, fechaHasta } = useCambiariasStore();
  const { data: divisas = [] } = useDivisasQuery();
  const {
    data: cotizacion,
    isError,
    error,
  } = useCotizacionesQuery(fecha);
  const { data: evolucionData } = useEvolucionQuery(moneda, fechaDesde, fechaHasta);
  const evolucion = evolucionData?.results ?? [];
  const evolucionCount = evolucionData?.count ?? 0;

  if (isError) {
    return (
      <section className="rounded-2xl border border-amber-400/20 bg-card/80 p-5 shadow-panel">
        <div className="flex items-start gap-3 text-amber-200">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <h2 className="font-serif text-xl">No se pudo consultar</h2>
            <p className="mt-1 text-sm text-slate-300">{error.message}</p>
          </div>
        </div>
      </section>
    );
  }

  const detalle = cotizacion?.detalle ?? [];
  const usd = detalle.find((item) => item.codigoMoneda === "USD");
  const eur = detalle.find((item) => item.codigoMoneda === "EUR");
  const first = evolucion[0]?.detalle[0];
  const last = evolucion[evolucion.length - 1]?.detalle[0];
  const variation =
    first && last && first.tipoCotizacion
      ? ((last.tipoCotizacion - first.tipoCotizacion) / first.tipoCotizacion) * 100
      : null;

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <h2 className="font-serif text-xl text-white">Última jornada</h2>
      <p className="mt-1 text-sm text-slate-400">
        tipoCotizacion es pesos por unidad. tipoPase es el pase a dólar.
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <Stat label="Fecha" value={formatDateAR(cotizacion?.fecha)} />
        <Stat label="Divisas en maestro" value={String(divisas.length || "—")} />
        <Stat
          label="USD"
          value={usd ? `$ ${formatRate(usd.tipoCotizacion, 2)}` : "—"}
        />
        <Stat
          label="EUR"
          value={eur ? `$ ${formatRate(eur.tipoCotizacion, 2)}` : "—"}
        />
        <Stat
          label={`Puntos ${moneda}`}
          value={evolucionCount ? String(evolucionCount) : "—"}
        />
        <Stat
          label={`Var. ${moneda}`}
          value={
            variation == null
              ? "—"
              : `${variation > 0 ? "+" : ""}${formatRate(variation, 2)}%`
          }
          color={
            variation == null
              ? undefined
              : variation >= 0
                ? "#EF6B6B"
                : "#3D9B74"
          }
        />
      </dl>
    </section>
  );
}

function Stat({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="rounded-xl bg-white/4 px-3 py-2.5">
      <dt className="text-xs uppercase tracking-[0.14em] text-slate-400">
        {label}
      </dt>
      <dd className="mt-1 text-slate-100" style={color ? { color } : undefined}>
        {value}
      </dd>
    </div>
  );
}
