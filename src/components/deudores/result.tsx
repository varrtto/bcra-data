"use client";

import { AlertCircle, Landmark } from "lucide-react";
import { formatCuit, formatMilesPesos, formatPeriodo } from "@/lib/bcra";
import {
  situacionColor,
  situacionLabel,
  worstSituacion,
} from "@/lib/deudores/situacion";
import { flattenRejectedCheques } from "@/components/deudores/charts";
import { useDeudoresStore } from "@/store/use-deudores-store";

export function DeudoresResult() {
  const { current, currentError, isLookingUp } = useDeudoresStore();

  if (isLookingUp) {
    return (
      <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
        <div className="h-40 animate-pulse rounded-xl bg-white/5" />
      </section>
    );
  }

  if (currentError) {
    return (
      <section className="rounded-2xl border border-amber-400/20 bg-card/80 p-5 shadow-panel">
        <div className="flex items-start gap-3 text-amber-200">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <h2 className="font-serif text-xl">No se pudo consultar</h2>
            <p className="mt-1 text-sm text-slate-300">{currentError}</p>
          </div>
        </div>
      </section>
    );
  }

  if (!current) {
    return (
      <section className="rounded-2xl border border-dashed border-white/10 bg-card/50 p-5">
        <h2 className="font-serif text-xl text-white">Resultado</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Los montos de deuda están en miles de pesos. La clasificación 1 a 5
          sigue el Texto ordenado de deudores del BCRA. Los derechos de
          rectificación se ejercen ante la entidad informante.
        </p>
      </section>
    );
  }

  const latest = current.deudas?.periodos[0];
  const entidades = latest?.entidades ?? [];
  const total = entidades.reduce((sum, item) => sum + item.monto, 0);
  const peor = worstSituacion(entidades.map((item) => item.situacion));
  const cheques = flattenRejectedCheques(current);

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
            {formatCuit(current.identificacion)}
          </p>
          <h2 className="mt-1 font-serif text-xl text-white">
            {current.denominacion}
          </h2>
        </div>
        <Landmark className="h-5 w-5 text-celeste" />
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <Stat
          label="Período"
          value={latest ? formatPeriodo(latest.periodo) : "—"}
        />
        <Stat
          label="Deuda (miles $)"
          value={latest ? formatMilesPesos(total) : "—"}
        />
        <Stat
          label="Entidades"
          value={latest ? String(entidades.length) : "—"}
        />
        <Stat
          label="Peor situación"
          value={peor ? situacionLabel(peor) : "—"}
          color={peor ? situacionColor(peor) : undefined}
        />
        <Stat
          label="Historial"
          value={
            current.historicas
              ? `${current.historicas.periodos.length} meses`
              : current.errors.historicas ?? "Sin datos"
          }
        />
        <Stat
          label="Cheques rechazados"
          value={
            current.chequesRechazados
              ? String(cheques.length)
              : current.errors.chequesRechazados ?? "Sin datos"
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
