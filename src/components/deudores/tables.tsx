"use client";

import { formatCuit, formatMilesPesos } from "@/lib/bcra";
import { situacionColor, situacionLabel } from "@/lib/deudores/situacion";
import type { DeudoresLookup } from "@/lib/deudores/types";
import { flattenRejectedCheques, formatChequeMonto } from "@/components/deudores/charts";
import { useHydrated } from "@/lib/use-hydrated";
import { useLookupDeudor } from "@/lib/query";
import { useDeudoresStore } from "@/store/use-deudores-store";

export function DeudasTable({ current }: { current: DeudoresLookup | null }) {
  const entidades = current?.deudas?.periodos[0]?.entidades ?? [];

  if (!current) return null;

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <h2 className="font-serif text-xl text-white">Deuda vigente por entidad</h2>
      <p className="mt-1 text-sm text-slate-400">
        Montos en miles de pesos. FechaSit1 es desde cuándo está en situación 1.
      </p>
      {entidades.length === 0 ? (
        <p className="mt-4 rounded-xl bg-white/4 px-4 py-3 text-sm text-slate-400">
          {current.errors.deudas ?? "Sin entidades en el último período."}
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.14em] text-slate-400">
              <tr>
                <th className="pb-2 font-medium">Entidad</th>
                <th className="pb-2 font-medium">Situación</th>
                <th className="pb-2 font-medium">Monto</th>
                <th className="pb-2 font-medium">Atraso</th>
                <th className="pb-2 font-medium">Flags</th>
              </tr>
            </thead>
            <tbody>
              {entidades.map((entidad) => (
                <tr
                  key={entidad.entidad}
                  className="border-t border-white/8 text-slate-200"
                >
                  <td className="py-2.5">{entidad.entidad}</td>
                  <td className="py-2.5" style={{ color: situacionColor(entidad.situacion) }}>
                    {situacionLabel(entidad.situacion)}
                  </td>
                  <td className="py-2.5 font-mono text-xs">
                    {formatMilesPesos(entidad.monto)}
                  </td>
                  <td className="py-2.5">{entidad.diasAtrasoPago ?? 0}</td>
                  <td className="py-2.5 text-xs text-slate-400">
                    {flags(entidad).join(" · ") || "—"}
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

export function ChequesRechazadosTable({ current }: { current: DeudoresLookup | null }) {
  const rows = flattenRejectedCheques(current);

  if (!current) return null;

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <h2 className="font-serif text-xl text-white">Cheques rechazados</h2>
      <p className="mt-1 text-sm text-slate-400">
        Causales habituales: sin fondos o defectos formales. El monto está en
        pesos.
      </p>
      {rows.length === 0 ? (
        <p className="mt-4 rounded-xl bg-white/4 px-4 py-3 text-sm text-slate-400">
          {current.errors.chequesRechazados ?? "Sin cheques rechazados informados."}
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.14em] text-slate-400">
              <tr>
                <th className="pb-2 font-medium">Cheque</th>
                <th className="pb-2 font-medium">Causal</th>
                <th className="pb-2 font-medium">Monto</th>
                <th className="pb-2 font-medium">Rechazo</th>
                <th className="pb-2 font-medium">Multa</th>
                <th className="pb-2 font-medium">Banco</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={`${row.entidad}-${row.nroCheque}-${row.fechaRechazo}`}
                  className="border-t border-white/8 text-slate-200"
                >
                  <td className="py-2.5 font-mono text-xs">{row.nroCheque}</td>
                  <td className="py-2.5">{row.causal}</td>
                  <td className="py-2.5">{formatChequeMonto(row.monto)}</td>
                  <td className="py-2.5">{formatDate(row.fechaRechazo)}</td>
                  <td className="py-2.5">{row.estadoMulta ?? row.fechaPagoMulta ?? "—"}</td>
                  <td className="py-2.5 text-slate-400">{row.entidad}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function DeudoresHistory() {
  const { history, clearHistory } = useDeudoresStore();
  const { lookup } = useLookupDeudor();
  const hydrated = useHydrated();

  if (!hydrated) {
    return (
      <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
        <div className="h-24 animate-pulse rounded-xl bg-white/5" />
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl text-white">Consultas recientes</h2>
          <p className="mt-1 text-sm text-slate-400">
            Historial local. El período más reciente informado aparece en la
            consulta de deudas.
          </p>
        </div>
        {history.length > 0 ? (
          <button
            type="button"
            onClick={clearHistory}
            className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
          >
            Limpiar
          </button>
        ) : null}
      </div>
      {history.length === 0 ? (
        <p className="rounded-xl bg-white/4 px-4 py-3 text-sm text-slate-400">
          Todavía no hay consultas. Probá los ejemplos públicos.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.14em] text-slate-400">
              <tr>
                <th className="pb-2 font-medium">CUIT</th>
                <th className="pb-2 font-medium">Denominación</th>
                <th className="pb-2 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr
                  key={item.id}
                  className="cursor-pointer border-t border-white/8 text-slate-200 hover:bg-white/4"
                  onClick={() => void lookup(String(item.identificacion))}
                >
                  <td className="py-2.5 font-mono text-xs">
                    {formatCuit(item.identificacion)}
                  </td>
                  <td className="py-2.5">{item.denominacion ?? "—"}</td>
                  <td className="py-2.5">{item.error ? "Error" : "OK"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function flags(entidad: {
  refinanciaciones?: boolean;
  recategorizacionOblig?: boolean;
  situacionJuridica?: boolean;
  irrecDisposicionTecnica?: boolean;
  enRevision: boolean;
  procesoJud: boolean;
}) {
  const items: string[] = [];
  if (entidad.refinanciaciones) items.push("Refinanciaciones");
  if (entidad.recategorizacionOblig) items.push("Recategorización");
  if (entidad.situacionJuridica) items.push("Sit. jurídica");
  if (entidad.irrecDisposicionTecnica) items.push("Irrec. técnica");
  if (entidad.enRevision) items.push("En revisión");
  if (entidad.procesoJud) items.push("Proceso judicial");
  return items;
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}
