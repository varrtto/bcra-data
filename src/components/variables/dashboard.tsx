"use client";

import { ChartCard } from "@/components/chart-card";
import { PageShell } from "@/components/page-shell";
import {
  CategoriasBar,
  PeriodicidadPie,
  SerieLine,
} from "@/components/variables/charts";
import { VariablesLookup } from "@/components/variables/lookup";
import { VariablesSummary } from "@/components/variables/summary";
import { CatalogoTable, PrincipalesTable } from "@/components/variables/tables";
import { useVariablesQuery } from "@/lib/query";
import { useVariablesStore } from "@/store/use-variables-store";

export function VariablesDashboard() {
  const selectedId = useVariablesStore((state) => state.selectedId);
  const { data: variables = [], error } = useVariablesQuery();
  const selected = variables.find((item) => item.idVariable === selectedId);

  return (
    <PageShell
      kicker="BCRA · Estadísticas monetarias v4.0"
      title="Principales variables"
      docsHref="https://www.bcra.gob.ar/archivos/Catalogo/Content/files/pdf/principales-variables-v4.pdf"
    >
      <p className="max-w-3xl text-sm leading-6 text-slate-400">
        Series monetarias publicadas por el BCRA: catálogo con categoría y
        periodicidad, evolución por fechas y metodología de cada idVariable.
      </p>

      {error ? (
        <p className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error.message}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <VariablesLookup />
        <VariablesSummary />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Catálogo por categoría"
          subtitle="Cantidad de series en cada agrupamiento del BCRA."
        >
          <CategoriasBar />
        </ChartCard>
        <ChartCard
          title="Periodicidad"
          subtitle="Diaria, mensual o trimestral según el maestro v4."
        >
          <PeriodicidadPie />
        </ChartCard>
      </div>

      <ChartCard
        title={selected?.descripcion ?? `Serie ${selectedId}`}
        subtitle={
          selected?.unidadExpresion ??
          "Valores en el rango consultado. El límite de la API es 3000 observaciones."
        }
      >
        <SerieLine />
      </ChartCard>

      <PrincipalesTable />
      <CatalogoTable />
    </PageShell>
  );
}
