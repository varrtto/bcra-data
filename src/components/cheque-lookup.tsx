"use client";

import { useMemo, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { DOC_EXAMPLES } from "@/lib/examples";
import { useEntidadesQuery, useLookupCheque } from "@/lib/query";
import { useChequesStore } from "@/store/use-cheques-store";

export function ChequeLookup() {
  const { data: entidades = [] } = useEntidadesQuery();
  const {
    selectedCodigoEntidad,
    chequeNumber,
    entidadSearch,
    isLookingUp,
    setEntidadSearch,
    setChequeNumber,
    setSelectedCodigoEntidad,
  } = useChequesStore();
  const { lookupCheque } = useLookupCheque();
  const [open, setOpen] = useState(false);

  const selected = entidades.find(
    (item) => item.codigoEntidad === selectedCodigoEntidad,
  );

  const filtered = useMemo(() => {
    const query = entidadSearch.trim().toLowerCase();
    if (!query) return entidades.slice(0, 12);
    return entidades
      .filter(
        (item) =>
          item.denominacion.toLowerCase().includes(query) ||
          String(item.codigoEntidad).includes(query),
      )
      .slice(0, 12);
  }, [entidadSearch, entidades]);

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <h2 className="font-serif text-xl text-white">Consultar un cheque</h2>
      <p className="mt-1 text-sm text-slate-400">
        La API responde si un número de cheque de una entidad está denunciado
        como extraviado, sustraído o adulterado.
      </p>

      <form
        className="mt-5 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void lookupCheque();
        }}
      >
        <label className="relative block">
          <span className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-slate-400">
            Entidad
          </span>
          <input
            value={open ? entidadSearch : (selected?.denominacion ?? entidadSearch)}
            onChange={(event) => {
              setEntidadSearch(event.target.value);
              setOpen(true);
            }}
            onFocus={() => {
              setEntidadSearch(selected?.denominacion ?? "");
              setOpen(true);
            }}
            onBlur={() => {
              window.setTimeout(() => setOpen(false), 150);
            }}
            placeholder="Buscar banco o código"
            className="w-full rounded-xl border border-white/10 bg-navy px-3 py-2.5 text-sm text-white outline-none ring-celeste/0 transition focus:border-celeste/40 focus:ring-4 focus:ring-celeste/10"
          />
          {open ? (
            <ul className="absolute z-20 mt-2 max-h-64 w-full overflow-auto rounded-xl border border-white/10 bg-[#152033] py-1 shadow-2xl">
              {filtered.length === 0 ? (
                <li className="px-3 py-2 text-sm text-slate-400">
                  Sin coincidencias
                </li>
              ) : (
                filtered.map((entidad) => (
                  <li key={entidad.codigoEntidad}>
                    <button
                      type="button"
                      className="flex w-full items-start justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-white/5"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        setSelectedCodigoEntidad(entidad.codigoEntidad);
                        setEntidadSearch(entidad.denominacion);
                        setOpen(false);
                      }}
                    >
                      <span className="text-slate-100">{entidad.denominacion}</span>
                      <span className="shrink-0 text-xs text-celeste">
                        {entidad.codigoEntidad}
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          ) : null}
        </label>

        <label>
          <span className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-slate-400">
            Número de cheque
          </span>
          <input
            inputMode="numeric"
            value={chequeNumber}
            onChange={(event) => setChequeNumber(event.target.value)}
            placeholder="Ej. 20377516"
            className="w-full rounded-xl border border-white/10 bg-navy px-3 py-2.5 text-sm text-white outline-none focus:border-celeste/40 focus:ring-4 focus:ring-celeste/10"
          />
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
          Ejemplos de la documentación
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {DOC_EXAMPLES.map((example) => (
            <button
              key={example.numeroCheque}
              type="button"
              onClick={() => void lookupCheque(example.codigoEntidad, example.numeroCheque)}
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
