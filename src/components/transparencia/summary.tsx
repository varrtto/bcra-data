"use client";

import { AlertCircle } from "lucide-react";
import { formatDateAR, formatNumber } from "@/lib/bcra";
import { numericField, productoBySlug } from "@/lib/transparencia/types";
import { useProductosQuery } from "@/lib/query";
import { useTransparenciaStore } from "@/store/use-transparencia-store";

export function TransparenciaSummary() {
  const { producto, codigoEntidad } = useTransparenciaStore();
  const { data: items = [], isError, error } = useProductosQuery(
    producto,
    codigoEntidad,
  );
  const config = productoBySlug(producto);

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

  const bancos = new Set(items.map((item) => item.codigoEntidad)).size;
  const rates = items
    .map((item) => numericField(item, config?.rateKey))
    .filter((value): value is number => value != null && value > 0)
    .sort((a, b) => a - b);
  const median = rates.length
    ? rates[Math.floor(rates.length / 2)]
    : null;
  const fechas = items
    .map((item) => item.fechaInformacion)
    .filter(Boolean)
    .sort();
  const latest = fechas[fechas.length - 1];

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
        {codigoEntidad ? `Entidad ${codigoEntidad}` : "Mercado"}
      </p>
      <h2 className="mt-1 font-serif text-xl text-white">
        {config?.title ?? "Productos"}
      </h2>
      <p className="mt-2 text-sm text-slate-400">
        Datos declarados por las entidades. Se actualizan en días hábiles.
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <Stat label="Productos" value={String(items.length)} />
        <Stat label="Entidades" value={String(bancos || "—")} />
        <Stat
          label={config?.rateLabel ?? "Indicador"}
          value={median == null ? "—" : formatNumber(median, 2)}
        />
        <Stat label="Última fecha" value={formatDateAR(latest)} />
      </dl>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/4 px-3 py-2.5">
      <dt className="text-xs uppercase tracking-[0.14em] text-slate-400">
        {label}
      </dt>
      <dd className="mt-1 text-slate-100">{value}</dd>
    </div>
  );
}
