"use client";

import { ChartCard } from "@/components/chart-card";
import { PageShell } from "@/components/page-shell";
import {
  EntidadesBar,
  GrupoPie,
  TasasBar,
} from "@/components/transparencia/charts";
import { TransparenciaLookup } from "@/components/transparencia/lookup";
import { TransparenciaSummary } from "@/components/transparencia/summary";
import { ProductosTable } from "@/components/transparencia/tables";
import { productoBySlug } from "@/lib/transparencia/types";
import { useTransparenciaStore } from "@/store/use-transparencia-store";

export function TransparenciaDashboard() {
  const producto = useTransparenciaStore((state) => state.producto);
  const config = productoBySlug(producto);

  return (
    <PageShell
      kicker="BCRA · Régimen de Transparencia v1.0"
      title="Régimen de transparencia"
      docsHref="https://www.bcra.gob.ar/archivos/Catalogo/Content/files/pdf/regimen-transparencia-v1.pdf"
    >
      <p className="max-w-3xl text-sm leading-6 text-slate-400">
        Productos y condiciones que las entidades financieras declaran al BCRA:
        cajas de ahorro, paquetes, plazos fijos, préstamos y tarjetas. Las tasas
        y comisiones sirven para comparar ofertas, no son una recomendación.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <TransparenciaLookup />
        <TransparenciaSummary />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Productos por entidad"
          subtitle="Cantidad de líneas informadas en el producto elegido."
        >
          <EntidadesBar />
        </ChartCard>
        <ChartCard
          title={config?.groupLabel ?? "Composición"}
          subtitle="Agrupamiento informado por las entidades."
        >
          <GrupoPie />
        </ChartCard>
      </div>

      <ChartCard
        title={config?.rateLabel ?? "Indicador"}
        subtitle={
          config?.preferHighRate
            ? "Mayores TEA mínimas informadas."
            : config?.rateKey
              ? "Menores valores informados (mayores a cero)."
              : "Este producto no publica una tasa comparable."
        }
      >
        <TasasBar />
      </ChartCard>

      <ProductosTable />
    </PageShell>
  );
}
