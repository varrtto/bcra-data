"use client";

import { AlertCircle } from "lucide-react";
import { formatDateAR, formatNumber } from "@/lib/bcra";
import {
  MONEDA_LABEL,
  PERIODICIDAD_LABEL,
} from "@/lib/variables/types";
import { useMetodologiaQuery, useSerieQuery, useVariablesQuery } from "@/lib/query";
import { useVariablesStore } from "@/store/use-variables-store";

export function VariablesSummary() {
  const { selectedId, fechaDesde, fechaHasta } = useVariablesStore();
  const { data: variables = [] } = useVariablesQuery();
  const {
    data: serieData,
    isError,
    error,
  } = useSerieQuery(selectedId, fechaDesde, fechaHasta);
  const { data: metodologia } = useMetodologiaQuery(selectedId);
  const serie = serieData?.detalle ?? [];
  const serieCount = serieData?.count ?? 0;

  const selected = variables.find((item) => item.idVariable === selectedId);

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

  const first = serie[0];
  const last = serie[serie.length - 1];
  const variation =
    first && last && first.valor
      ? ((last.valor - first.valor) / first.valor) * 100
      : null;

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
        Variable {selectedId}
      </p>
      <h2 className="mt-1 font-serif text-xl text-white">
        {selected?.descripcion ?? "Serie monetaria"}
      </h2>
      <p className="mt-2 text-sm text-slate-400">
        {selected?.unidadExpresion ?? "—"} ·{" "}
        {selected ? PERIODICIDAD_LABEL[selected.periodicidad] ?? selected.periodicidad : "—"}
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <Stat
          label="Último valor"
          value={
            last ? formatNumber(last.valor) : selected
              ? formatNumber(selected.ultValorInformado)
              : "—"
          }
        />
        <Stat
          label="Fecha"
          value={formatDateAR(last?.fecha ?? selected?.ultFechaInformada)}
        />
        <Stat
          label="Puntos"
          value={serieCount ? String(serieCount) : "—"}
        />
        <Stat
          label="Variación"
          value={
            variation == null
              ? "—"
              : `${variation > 0 ? "+" : ""}${formatNumber(variation, 2)}%`
          }
          color={
            variation == null ? undefined : variation >= 0 ? "#3D9B74" : "#EF6B6B"
          }
        />
        <Stat label="Categoría" value={selected?.categoria ?? "—"} />
        <Stat
          label="Moneda"
          value={
            selected
              ? MONEDA_LABEL[selected.moneda] ?? selected.moneda
              : "—"
          }
        />
      </dl>

      {metodologia ? (
        <p className="mt-4 line-clamp-5 text-xs leading-5 text-slate-400">
          {metodologia.detalle}
        </p>
      ) : null}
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
