"use client";

import { useLookupCheque } from "@/lib/query";
import { useChequesStore } from "@/store/use-cheques-store";
import { useHydrated } from "@/lib/use-hydrated";

export function HistoryTable() {
  const { lookups, clearHistory } = useChequesStore();
  const { lookupCheque } = useLookupCheque();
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
          <h2 className="font-serif text-xl text-white">Historial de consultas</h2>
          <p className="mt-1 text-sm text-slate-400">
            Se guarda en este navegador con Zustand. No se envía al BCRA de nuevo
            al recargar.
          </p>
        </div>
        {lookups.length > 0 ? (
          <button
            type="button"
            onClick={clearHistory}
            className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
          >
            Limpiar
          </button>
        ) : null}
      </div>

      {lookups.length === 0 ? (
        <p className="rounded-xl bg-white/4 px-4 py-3 text-sm text-slate-400">
          Todavía no hay consultas. Probá los ejemplos de la documentación PDF.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.14em] text-slate-400">
              <tr>
                <th className="pb-2 font-medium">Cheque</th>
                <th className="pb-2 font-medium">Entidad</th>
                <th className="pb-2 font-medium">Estado</th>
                <th className="pb-2 font-medium">Detalles</th>
                <th className="pb-2 font-medium">Hora</th>
              </tr>
            </thead>
            <tbody>
              {lookups.map((lookup) => (
                <tr
                  key={lookup.id}
                  className="cursor-pointer border-t border-white/8 text-slate-200 hover:bg-white/4"
                  onClick={() =>
                    void lookupCheque(lookup.codigoEntidad, lookup.numeroCheque)
                  }
                >
                  <td className="py-2.5 font-mono text-xs">{lookup.numeroCheque}</td>
                  <td className="py-2.5">
                    {lookup.denominacionEntidad || lookup.codigoEntidad}
                  </td>
                  <td className="py-2.5">
                    {lookup.error
                      ? "Error"
                      : lookup.result?.denunciado
                        ? "Denunciado"
                        : "Sin denuncia"}
                  </td>
                  <td className="py-2.5">{lookup.result?.detalles.length ?? 0}</td>
                  <td className="py-2.5 text-slate-400">
                    {new Date(lookup.queriedAt).toLocaleTimeString("es-AR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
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
