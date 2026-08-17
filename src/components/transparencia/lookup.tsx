"use client";

import { useMemo, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { PRODUCTOS, type ProductoSlug } from "@/lib/transparencia/types";
import { useEntidadesQuery, useProductosQuery } from "@/lib/query";
import { useTransparenciaStore } from "@/store/use-transparencia-store";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-navy px-3 py-2.5 text-sm text-white outline-none focus:border-celeste/40 focus:ring-4 focus:ring-celeste/10";

const FEATURED_BANKS = [
  { codigo: 11, label: "Nación" },
  { codigo: 7, label: "Galicia" },
  { codigo: 14, label: "Provincia" },
  { codigo: 72, label: "Santander" },
] as const;

export function TransparenciaLookup() {
  const { producto, codigoEntidad, setProducto, setCodigoEntidad } =
    useTransparenciaStore();
  const { data: entidades = [] } = useEntidadesQuery();
  const productos = useProductosQuery(producto, codigoEntidad);
  const [bankQuery, setBankQuery] = useState("");
  const [open, setOpen] = useState(false);

  const selectedBank = entidades.find((item) => item.codigoEntidad === codigoEntidad);
  const banks = useMemo(() => {
    const term = bankQuery.trim().toLowerCase();
    return entidades
      .filter(
        (item) =>
          !term ||
          item.denominacion.toLowerCase().includes(term) ||
          String(item.codigoEntidad).includes(term),
      )
      .slice(0, 12);
  }, [entidades, bankQuery]);

  const loading = productos.isFetching;

  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel">
      <h2 className="font-serif text-xl text-white">Consultar productos</h2>
      <p className="mt-1 text-sm text-slate-400">
        Información que las entidades declaran al BCRA. Podés ver el mercado
        completo o filtrar por banco.
      </p>

      <form
        className="mt-5 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <fieldset>
          <legend className="mb-2 text-xs uppercase tracking-[0.16em] text-slate-400">
            Producto
          </legend>
          <div className="flex flex-wrap gap-2">
            {PRODUCTOS.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => setProducto(item.slug as ProductoSlug)}
                className={`rounded-full border px-3 py-1.5 text-xs transition ${
                  producto === item.slug
                    ? "border-celeste bg-celeste/15 text-white"
                    : "border-white/10 text-slate-300 hover:border-celeste/40 hover:text-white"
                }`}
              >
                {item.title}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="relative block">
          <span className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-slate-400">
            Entidad (opcional)
          </span>
          <input
            value={
              open ? bankQuery : (selectedBank?.denominacion ?? bankQuery)
            }
            onChange={(event) => {
              setBankQuery(event.target.value);
              setOpen(true);
            }}
            onFocus={() => {
              setBankQuery(selectedBank?.denominacion ?? "");
              setOpen(true);
            }}
            onBlur={() => window.setTimeout(() => setOpen(false), 150)}
            placeholder="Todas las entidades"
            className={inputClass}
          />
          {open ? (
            <ul className="absolute z-20 mt-2 max-h-64 w-full overflow-auto rounded-xl border border-white/10 bg-[#152033] py-1 shadow-2xl">
              <li>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm text-slate-300 hover:bg-white/5"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    setCodigoEntidad(null);
                    setBankQuery("");
                    setOpen(false);
                  }}
                >
                  Todas las entidades
                </button>
              </li>
              {banks.map((entidad) => (
                <li key={entidad.codigoEntidad}>
                  <button
                    type="button"
                    className="flex w-full items-start justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-white/5"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      setCodigoEntidad(entidad.codigoEntidad);
                      setBankQuery(entidad.denominacion);
                      setOpen(false);
                    }}
                  >
                    <span>{entidad.denominacion}</span>
                    <span className="shrink-0 text-xs text-celeste">
                      {entidad.codigoEntidad}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </label>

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
          Consultar
        </button>
      </form>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-white/8 pt-4">
        {FEATURED_BANKS.map((bank) => (
          <button
            key={bank.codigo}
            type="button"
            onClick={() => setCodigoEntidad(bank.codigo)}
            className={`rounded-full border px-3 py-1.5 text-xs ${
              codigoEntidad === bank.codigo
                ? "border-celeste bg-celeste/15 text-white"
                : "border-white/10 text-slate-300 hover:border-celeste/40 hover:text-white"
            }`}
          >
            {bank.label}
          </button>
        ))}
      </div>
    </section>
  );
}
