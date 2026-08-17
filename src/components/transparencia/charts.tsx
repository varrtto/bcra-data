"use client";

import dynamic from "next/dynamic";
import { formatNumber } from "@/lib/bcra";
import { nivoTheme, pieColors } from "@/lib/nivo-theme";
import {
  numericField,
  productoBySlug,
  type ProductoItem,
} from "@/lib/transparencia/types";
import { useProductosQuery } from "@/lib/query";
import { useTransparenciaStore } from "@/store/use-transparencia-store";

const ResponsivePie = dynamic(() => import("@nivo/pie").then((mod) => mod.ResponsivePie), {
  ssr: false,
  loading: () => <ChartSkeleton />,
});

const ResponsiveBar = dynamic(() => import("@nivo/bar").then((mod) => mod.ResponsiveBar), {
  ssr: false,
  loading: () => <ChartSkeleton />,
});

function ChartSkeleton() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-slate-400">
      Cargando gráfico…
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center px-6 text-center text-sm text-slate-400">
      {message}
    </div>
  );
}

export function EntidadesBar() {
  const { producto, codigoEntidad } = useTransparenciaStore();
  const { data: items = [], isPending } = useProductosQuery(producto, codigoEntidad);
  if (isPending) return <ChartSkeleton />;

  const counts = items.reduce<Record<string, number>>((acc, item) => {
    const name = shortName(item.descripcionEntidad);
    acc[name] = (acc[name] ?? 0) + 1;
    return acc;
  }, {});
  const data = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([entidad, cantidad]) => ({ entidad, cantidad }));

  if (data.length === 0) return <EmptyChart message="Sin productos para graficar." />;

  return (
    <ResponsiveBar
      data={data}
      keys={["cantidad"]}
      indexBy="entidad"
      layout="horizontal"
      theme={nivoTheme}
      colors={["#74ACDF"]}
      margin={{ top: 8, right: 16, bottom: 24, left: 120 }}
      padding={0.28}
      borderRadius={6}
      enableLabel={false}
      axisLeft={{ tickSize: 0 }}
    />
  );
}

export function TasasBar() {
  const { producto, codigoEntidad } = useTransparenciaStore();
  const { data: items = [], isPending } = useProductosQuery(producto, codigoEntidad);
  const config = productoBySlug(producto);
  if (isPending) return <ChartSkeleton />;
  if (!config?.rateKey) {
    return (
      <EmptyChart message="Este producto no informa una tasa o comisión comparable." />
    );
  }

  const ranked = items
    .map((item) => ({
      item,
      value: numericField(item, config.rateKey),
    }))
    .filter(
      (row): row is { item: ProductoItem; value: number } =>
        row.value != null && row.value > 0,
    )
    .sort((a, b) =>
      config.preferHighRate ? b.value - a.value : a.value - b.value,
    )
    .slice(0, 12)
    .map((row, index) => ({
      label: `${index + 1}. ${shortName(row.item.descripcionEntidad)}`,
      valor: row.value,
      nombre: row.item.nombreCorto || row.item.nombreCompleto || "",
    }));

  if (ranked.length === 0) {
    return <EmptyChart message="No hay tasas informadas mayores a cero." />;
  }

  return (
    <ResponsiveBar
      data={ranked}
      keys={["valor"]}
      indexBy="label"
      layout="horizontal"
      theme={nivoTheme}
      colors={[config.preferHighRate ? "#3D9B74" : "#D4A017"]}
      margin={{ top: 8, right: 24, bottom: 24, left: 140 }}
      padding={0.28}
      borderRadius={6}
      enableLabel={false}
      axisLeft={{ tickSize: 0 }}
      tooltip={({ data: datum }) => (
        <div className="rounded-lg border border-sky-200/20 bg-slate-900 px-3 py-2 text-xs text-slate-100">
          {datum.nombre}: {formatNumber(Number(datum.valor), 2)}
        </div>
      )}
    />
  );
}

export function GrupoPie() {
  const { producto, codigoEntidad } = useTransparenciaStore();
  const { data: items = [], isPending } = useProductosQuery(producto, codigoEntidad);
  const config = productoBySlug(producto);
  if (isPending) return <ChartSkeleton />;
  if (!config?.groupKey) {
    return <EmptyChart message="Este producto no tiene un agrupamiento para el gráfico." />;
  }

  const counts = items.reduce<Record<string, number>>((acc, item) => {
    const raw = item[config.groupKey ?? ""];
    const label = String(raw ?? "Sin dato");
    acc[label] = (acc[label] ?? 0) + 1;
    return acc;
  }, {});
  const data = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([id, value]) => ({ id, label: id, value }));

  if (data.length === 0) return <EmptyChart message="Sin categorías para graficar." />;

  return (
    <ResponsivePie
      data={data}
      theme={nivoTheme}
      colors={pieColors}
      margin={{ top: 16, right: 16, bottom: 72, left: 16 }}
      innerRadius={0.58}
      padAngle={1.4}
      cornerRadius={6}
      enableArcLinkLabels={false}
      arcLabelsTextColor="#0B1220"
      legends={[
        {
          anchor: "bottom",
          direction: "column",
          translateY: 66,
          itemWidth: 220,
          itemHeight: 14,
          symbolSize: 10,
        },
      ]}
    />
  );
}

function shortName(name: string) {
  return name
    .replace(/^BANCO (DE LA |DE |DEL )?/, "")
    .replace(/S\.?A\.?U?\.?$/i, "")
    .trim()
    .slice(0, 22);
}
