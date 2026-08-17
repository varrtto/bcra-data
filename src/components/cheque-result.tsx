"use client";

import { AlertCircle, CheckCircle2, ShieldAlert } from "lucide-react";
import { useChequesStore } from "@/store/use-cheques-store";

export function ChequeResult() {
  const { currentResult, currentError, isLookingUp } = useChequesStore();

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

  if (!currentResult) {
    return (
      <section className="rounded-2xl border border-dashed border-white/10 bg-card/50 p-5">
        <h2 className="font-serif text-xl text-white">Resultado</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Elegí una entidad y un número de cheque. Verificá que el número
          coincida en los cuatro lugares impresos del documento: si hay
          diferencias, podría estar adulterado.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
            Cheque {currentResult.numeroCheque}
          </p>
          <h2 className="mt-1 font-serif text-xl text-white">
            {currentResult.denominacionEntidad}
          </h2>
        </div>
        <StatusBadge denunciado={currentResult.denunciado} />
      </div>

      <p className="mt-3 text-sm text-slate-400">
        Fecha de procesamiento: {formatDate(currentResult.fechaProcesamiento)}
      </p>

      {currentResult.detalles.length === 0 ? (
        <p className="mt-6 rounded-xl bg-white/4 px-4 py-3 text-sm text-slate-300">
          No hay denuncias registradas para este número en la entidad
          seleccionada.
        </p>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.14em] text-slate-400">
              <tr>
                <th className="pb-2 font-medium">Sucursal</th>
                <th className="pb-2 font-medium">Cuenta</th>
                <th className="pb-2 font-medium">Causal</th>
              </tr>
            </thead>
            <tbody>
              {currentResult.detalles.map((detalle) => (
                <tr
                  key={`${detalle.sucursal}-${detalle.numeroCuenta}`}
                  className="border-t border-white/8 text-slate-200"
                >
                  <td className="py-2.5">{detalle.sucursal}</td>
                  <td className="py-2.5 font-mono text-xs">
                    {detalle.numeroCuenta}
                  </td>
                  <td className="py-2.5">{detalle.causal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function StatusBadge({ denunciado }: { denunciado: boolean }) {
  if (denunciado) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-3 py-1 text-xs font-semibold text-red-300">
        <ShieldAlert className="h-3.5 w-3.5" />
        Denunciado
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
      <CheckCircle2 className="h-3.5 w-3.5" />
      Sin denuncia
    </span>
  );
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}
