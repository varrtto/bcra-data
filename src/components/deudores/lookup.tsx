"use client";

import { Loader2, Search } from "lucide-react";
import { formatCuit } from "@/lib/bcra";
import { DEUDORES_EXAMPLES } from "@/lib/deudores/examples";
import { useLookupDeudor } from "@/lib/query";
import { useDeudoresStore } from "@/store/use-deudores-store";

export function DeudoresLookup() {
  const { identificacion, isLookingUp, setIdentificacion } = useDeudoresStore();
  const { lookup } = useLookupDeudor();

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <h2 className="font-serif text-xl text-white">Consultar identificación</h2>
      <p className="mt-1 text-sm text-slate-400">
        CUIT, CUIL o CDI de 11 dígitos. La consulta pide deudas vigentes,
        historial de 24 meses y cheques rechazados.
      </p>

      <form
        className="mt-5 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void lookup();
        }}
      >
        <label>
          <span className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-slate-400">
            Identificación
          </span>
          <input
            inputMode="numeric"
            value={identificacion}
            onChange={(event) => setIdentificacion(event.target.value)}
            placeholder="33693450239"
            className="w-full rounded-xl border border-white/10 bg-navy px-3 py-2.5 font-mono text-sm text-white outline-none focus:border-celeste/40 focus:ring-4 focus:ring-celeste/10"
          />
          <span className="mt-1.5 block text-xs text-slate-500">
            {identificacion.length === 11
              ? formatCuit(identificacion)
              : `${identificacion.length}/11 dígitos`}
          </span>
        </label>

        <button
          type="submit"
          disabled={isLookingUp}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-celeste px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-[#8BBBE6] disabled:opacity-60"
        >
          {isLookingUp ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          Consultar
        </button>
      </form>

      <div className="mt-5 border-t border-white/8 pt-4">
        <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
          Ejemplos públicos
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {DEUDORES_EXAMPLES.map((example) => (
            <button
              key={example.identificacion}
              type="button"
              onClick={() => void lookup(example.identificacion)}
              className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-300 transition hover:border-celeste/40 hover:text-white"
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
