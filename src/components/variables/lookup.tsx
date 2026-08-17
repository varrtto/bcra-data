"use client";

import { useMemo, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { FEATURED_VARIABLES } from "@/lib/variables/types";
import { useSerieQuery, useVariablesQuery } from "@/lib/query";
import { useVariablesStore } from "@/store/use-variables-store";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-navy px-3 py-2.5 text-sm text-white outline-none focus:border-celeste/40 focus:ring-4 focus:ring-celeste/10 [color-scheme:dark]";

export function VariablesLookup() {
  const {
    search,
    categoria,
    periodicidad,
    selectedId,
    fechaDesde,
    fechaHasta,
    setSearch,
    setCategoria,
    setPeriodicidad,
    setSelectedId,
    setFechaDesde,
    setFechaHasta,
  } = useVariablesStore();
  const { data: variables = [] } = useVariablesQuery();
  const serie = useSerieQuery(selectedId, fechaDesde, fechaHasta);
  const [open, setOpen] = useState(false);

  const categorias = useMemo(
    () =>
      [...new Set(variables.map((item) => item.categoria))].sort((a, b) =>
        a.localeCompare(b, "es"),
      ),
    [variables],
  );

  const selected = variables.find((item) => item.idVariable === selectedId);
  const matches = useMemo(() => {
    const term = search.trim().toLowerCase();
    return variables
      .filter((item) => {
        if (categoria && item.categoria !== categoria) return false;
        if (periodicidad === "T" || periodicidad === "Q") {
          if (item.periodicidad !== "T" && item.periodicidad !== "Q") return false;
        } else if (periodicidad && item.periodicidad !== periodicidad) {
          return false;
        }
        if (!term) return true;
        return (
          item.descripcion.toLowerCase().includes(term) ||
          String(item.idVariable).includes(term)
        );
      })
      .slice(0, 12);
  }, [variables, search, categoria, periodicidad]);

  const loading = serie.isFetching;

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <h2 className="font-serif text-xl text-white">Elegir una serie</h2>
      <p className="mt-1 text-sm text-slate-400">
        El catálogo tiene más de mil variables. Filtrá por texto o categoría y
        pedí un rango de fechas.
      </p>

      <form
        className="mt-5 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <label className="relative block">
          <span className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-slate-400">
            Variable
          </span>
          <input
            value={open ? search : (selected?.descripcion ?? search)}
            onChange={(event) => {
              setSearch(event.target.value);
              setOpen(true);
            }}
            onFocus={() => {
              setSearch(selected?.descripcion ?? "");
              setOpen(true);
            }}
            onBlur={() => window.setTimeout(() => setOpen(false), 150)}
            placeholder="Reservas, BADLAR, id…"
            className={inputClass}
          />
          {open ? (
            <ul className="absolute z-20 mt-2 max-h-64 w-full overflow-auto rounded-xl border border-white/10 bg-[#152033] py-1 shadow-2xl">
              {matches.length === 0 ? (
                <li className="px-3 py-2 text-sm text-slate-400">
                  Sin coincidencias
                </li>
              ) : (
                matches.map((item) => (
                  <li key={item.idVariable}>
                    <button
                      type="button"
                      className="flex w-full items-start justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-white/5"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        setSearch(item.descripcion);
                        setOpen(false);
                        setSelectedId(item.idVariable);
                      }}
                    >
                      <span className="text-slate-100">{item.descripcion}</span>
                      <span className="shrink-0 text-xs text-celeste">
                        {item.idVariable}
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          ) : null}
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-slate-400">
              Categoría
            </span>
            <select
              value={categoria}
              onChange={(event) => setCategoria(event.target.value)}
              className={inputClass}
            >
              <option value="">Todas</option>
              {categorias.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-slate-400">
              Periodicidad
            </span>
            <select
              value={periodicidad}
              onChange={(event) => setPeriodicidad(event.target.value)}
              className={inputClass}
            >
              <option value="">Todas</option>
              <option value="D">Diaria</option>
              <option value="M">Mensual</option>
              <option value="T">Trimestral</option>
            </select>
          </label>
        </div>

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
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-celeste px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-[#8BBBE6] disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          Consultar serie
        </button>
      </form>

      <div className="mt-5 border-t border-white/8 pt-4">
        <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
          Principales
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {FEATURED_VARIABLES.map((item) => (
            <button
              key={item.idVariable}
              type="button"
              onClick={() => setSelectedId(item.idVariable)}
              className={`rounded-full border px-3 py-1.5 text-xs transition ${
                selectedId === item.idVariable
                  ? "border-celeste bg-celeste/15 text-white"
                  : "border-white/10 text-slate-300 hover:border-celeste/40 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
