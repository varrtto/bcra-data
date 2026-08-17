"use client";

import { ChartCard } from "@/components/chart-card";
import {
  CotizacionesBar,
  EvolucionLine,
  PaseBar,
} from "@/components/cambiarias/charts";
import { CambiariasLookup } from "@/components/cambiarias/lookup";
import { CambiariasSummary } from "@/components/cambiarias/summary";
import { CotizacionesTable, DivisasTable } from "@/components/cambiarias/tables";
import { PageShell } from "@/components/page-shell";
import { useDivisasQuery } from "@/lib/query";
import { useCambiariasStore } from "@/store/use-cambiarias-store";

export function CambiariasDashboard() {
  const moneda = useCambiariasStore((state) => state.moneda);
  const { error: divisasError } = useDivisasQuery();

  return (
    <PageShell
      kicker="BCRA · Estadísticas Cambiarias v1.0"
      title="Estadísticas cambiarias"
      docsHref="https://www.bcra.gob.ar/archivos/Catalogo/Content/files/pdf/estadisticascambiarias-v1.pdf"
    >
      <p className="max-w-3xl text-sm leading-6 text-slate-400">
        Tipos de cambio publicados por el BCRA: listado ISO de divisas,
        cotizaciones de una fecha y evolución de una moneda. La cotización está
        en pesos por unidad; el pase expresa la paridad contra el dólar.
      </p>

      {divisasError ? (
        <p className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {divisasError.message}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <CambiariasLookup />
        <CambiariasSummary />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Cotización en pesos"
          subtitle="Principales divisas de la jornada seleccionada."
        >
          <CotizacionesBar />
        </ChartCard>
        <ChartCard
          title="Pase a dólar"
          subtitle="tipoPase: dólares por una unidad de cada moneda."
        >
          <PaseBar />
        </ChartCard>
      </div>

      <ChartCard
        title={`Evolución de ${moneda}`}
        subtitle="tipoCotizacion en el rango pedido. Sin fechas, la API devuelve la última cotización."
      >
        <EvolucionLine />
      </ChartCard>

      <CotizacionesTable />
      <DivisasTable />
    </PageShell>
  );
}
