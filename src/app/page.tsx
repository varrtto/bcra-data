import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { API_CATALOG } from "@/lib/catalog";

export default function Home() {
  return (
    <PageShell kicker="BCRA · Catálogo de APIs" title="Datos públicos">
      <p className="max-w-3xl text-sm leading-6 text-slate-400">
        Cada API pública del Banco Central tiene su pantalla de consulta y
        gráficos.
      </p>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {API_CATALOG.map((api) => (
          <Link
            key={api.slug}
            href={api.href}
            className="group rounded-2xl border border-white/8 bg-card/80 p-6 shadow-panel transition hover:border-celeste/40"
          >
            <p className="text-xs uppercase tracking-[0.18em] text-celeste">
              {api.version}
            </p>
            <h2 className="mt-2 font-serif text-2xl text-white">{api.title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">{api.summary}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm text-celeste">
              Abrir
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </section>
    </PageShell>
  );
}
