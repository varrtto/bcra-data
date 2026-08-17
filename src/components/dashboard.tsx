"use client";

import { ChartCard } from "@/components/chart-card";
import {
  CategoryPie,
  CausalesBar,
  EntidadesTreemap,
  LookupStatusPie,
  SucursalesBar,
} from "@/components/charts";
import { ChequeLookup } from "@/components/cheque-lookup";
import { ChequeResult } from "@/components/cheque-result";
import { EntidadesTable } from "@/components/entidades-table";
import { HistoryTable } from "@/components/history-table";
import { KpiRow } from "@/components/kpi-row";
import { PageShell } from "@/components/page-shell";
import { useEntidadesQuery } from "@/lib/query";
import { useHydrated } from "@/lib/use-hydrated";
import { useChequesStore } from "@/store/use-cheques-store";

export function Dashboard() {
  const { data: entidades = [], isPending, error } = useEntidadesQuery();
  const lookups = useChequesStore((state) => state.lookups);
  const hydrated = useHydrated();

  return (
    <PageShell
      kicker="BCRA · API Cheques v1.0"
      title="Cheques denunciados"
      docsHref="https://www.bcra.gob.ar/archivos/Catalogo/Content/files/pdf/Cheques-v1.pdf"
    >
      <p className="max-w-3xl text-sm leading-6 text-slate-400">
        Visualización de la API pública de Cheques Denunciados del Banco
        Central. Los bancos se obtienen en vivo; cada consulta de cheque se
        grafica y queda en el historial local.
      </p>

      {error ? (
        <p className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error.message}
        </p>
      ) : null}

      <KpiRow entidades={entidades} lookups={hydrated ? lookups : []} />

      <div className="grid gap-6 lg:grid-cols-2">
        <ChequeLookup />
        <ChequeResult />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Composición del sistema"
          subtitle="Clasificación orientativa a partir de la denominación oficial."
        >
          {entidades.length ? (
            <CategoryPie entidades={entidades} />
          ) : (
            <ChartPlaceholder loading={isPending} />
          )}
        </ChartCard>
        <ChartCard
          title="Mapa de entidades"
          subtitle="Cada rectángulo es un banco. Pasá el cursor para ver el nombre completo."
        >
          {entidades.length ? (
            <EntidadesTreemap entidades={entidades} />
          ) : (
            <ChartPlaceholder loading={isPending} />
          )}
        </ChartCard>
        <ChartCard
          title="Resultado de consultas"
          subtitle="Denunciado, limpio o error, según el historial local."
        >
          <LookupStatusPie lookups={hydrated ? lookups : []} />
        </ChartCard>
        <ChartCard
          title="Causales denunciadas"
          subtitle="Titular vs. tercero en los cheques consultados."
        >
          <CausalesBar lookups={hydrated ? lookups : []} />
        </ChartCard>
      </div>

      <ChartCard
        title="Sucursales del último cheque con detalles"
        subtitle="Un número de cheque puede repetirse en varias cuentas de la misma entidad."
      >
        <SucursalesBar lookups={hydrated ? lookups : []} />
      </ChartCard>

      <EntidadesTable />
      <HistoryTable />
    </PageShell>
  );
}

function ChartPlaceholder({ loading }: { loading: boolean }) {
  return (
    <div className="flex h-full items-center justify-center text-sm text-slate-400">
      {loading ? "Cargando entidades…" : "Sin entidades para graficar."}
    </div>
  );
}
