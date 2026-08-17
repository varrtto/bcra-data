"use client";

import { ChartCard } from "@/components/chart-card";
import {
  ChequesCausalesPie,
  DeudaPorEntidadBar,
  HistorialLine,
  SituacionPie,
} from "@/components/deudores/charts";
import { DeudoresLookup } from "@/components/deudores/lookup";
import { DeudoresResult } from "@/components/deudores/result";
import {
  ChequesRechazadosTable,
  DeudasTable,
  DeudoresHistory,
} from "@/components/deudores/tables";
import { PageShell } from "@/components/page-shell";
import { useDeudoresStore } from "@/store/use-deudores-store";

export function DeudoresDashboard() {
  const current = useDeudoresStore((state) => state.current);

  return (
    <PageShell
      kicker="BCRA · Central de Deudores v1.0"
      title="Central de deudores"
      docsHref="https://www.bcra.gob.ar/archivos/Catalogo/Content/files/pdf/central-deudores-v1.pdf"
    >
      <p className="max-w-3xl text-sm leading-6 text-slate-400">
        Informe consolidado por CUIT/CUIL/CDI: financiaciones informadas por
        entidades, evolución de 24 meses y cheques rechazados. Los montos de
        deuda están en miles de pesos.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <DeudoresLookup />
        <DeudoresResult />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Situación vigente"
          subtitle="Clasificación 1 a 5 según el Texto ordenado de deudores."
        >
          <SituacionPie current={current} />
        </ChartCard>
        <ChartCard
          title="Deuda por entidad"
          subtitle="Último período informado. Montos en miles de pesos."
        >
          <DeudaPorEntidadBar current={current} />
        </ChartCard>
        <ChartCard
          title="Historial 24 meses"
          subtitle="Suma de montos informados en cada período."
        >
          <HistorialLine current={current} />
        </ChartCard>
        <ChartCard
          title="Cheques rechazados"
          subtitle="Agrupados por causal (sin fondos o defectos formales)."
        >
          <ChequesCausalesPie current={current} />
        </ChartCard>
      </div>

      <DeudasTable current={current} />
      <ChequesRechazadosTable current={current} />
      <DeudoresHistory />
    </PageShell>
  );
}
