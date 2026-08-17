"use client";

import dynamic from "next/dynamic";
import { formatCompact, formatDateAR, formatNumber } from "@/lib/bcra";
import { nivoTheme, pieColors } from "@/lib/nivo-theme";
import { PERIODICIDAD_LABEL } from "@/lib/variables/types";
import { useSerieQuery, useVariablesQuery } from "@/lib/query";
import { useVariablesStore } from "@/store/use-variables-store";

const ResponsivePie = dynamic(() => import("@nivo/pie").then((mod) => mod.ResponsivePie), {
  ssr: false,
  loading: () => <ChartSkeleton />,
});

const ResponsiveBar = dynamic(() => import("@nivo/bar").then((mod) => mod.ResponsiveBar), {
  ssr: false,
  loading: () => <ChartSkeleton />,
});

const ResponsiveLine = dynamic(() => import("@nivo/line").then((mod) => mod.ResponsiveLine), {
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

export function CategoriasBar() {
  const { data: variables = [], isPending } = useVariablesQuery();
  const counts = variables.reduce<Record<string, number>>((acc, item) => {
    acc[item.categoria] = (acc[item.categoria] ?? 0) + 1;
    return acc;
  }, {});

  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const top = ranked.slice(0, 8);
  const rest = ranked.slice(8).reduce((sum, [, value]) => sum + value, 0);
  const data = [
    ...top.map(([categoria, cantidad]) => ({
      categoria: categoria.length > 28 ? `${categoria.slice(0, 26)}…` : categoria,
      full: categoria,
      cantidad,
    })),
    ...(rest ? [{ categoria: "Otras", full: "Otras", cantidad: rest }] : []),
  ];

  if (isPending) return <ChartSkeleton />;
  if (data.length === 0) return <EmptyChart message="Cargando catálogo de series…" />;

  return (
    <ResponsiveBar
      data={data}
      keys={["cantidad"]}
      indexBy="categoria"
      layout="horizontal"
      theme={nivoTheme}
      colors={["#74ACDF"]}
      margin={{ top: 8, right: 16, bottom: 24, left: 128 }}
      padding={0.28}
      borderRadius={6}
      enableLabel={false}
      axisLeft={{ tickSize: 0 }}
      axisBottom={{ tickSize: 0 }}
      tooltip={({ data: datum }) => (
        <div className="rounded-lg border border-sky-200/20 bg-slate-900 px-3 py-2 text-xs text-slate-100">
          {datum.full}: {datum.cantidad}
        </div>
      )}
    />
  );
}

export function PeriodicidadPie() {
  const { data: variables = [], isPending } = useVariablesQuery();
  const counts = variables.reduce<Record<string, number>>((acc, item) => {
    const label = PERIODICIDAD_LABEL[item.periodicidad] ?? item.periodicidad;
    acc[label] = (acc[label] ?? 0) + 1;
    return acc;
  }, {});
  const data = Object.entries(counts).map(([id, value]) => ({
    id,
    label: id,
    value,
  }));

  if (isPending) return <ChartSkeleton />;
  if (data.length === 0) return <EmptyChart message="Sin periodicidad para graficar." />;

  return (
    <ResponsivePie
      data={data}
      theme={nivoTheme}
      colors={pieColors}
      margin={{ top: 16, right: 16, bottom: 56, left: 16 }}
      innerRadius={0.6}
      padAngle={1.6}
      cornerRadius={6}
      enableArcLinkLabels={false}
      arcLabelsTextColor="#0B1220"
      legends={[
        {
          anchor: "bottom",
          direction: "row",
          translateY: 46,
          itemWidth: 110,
          itemHeight: 16,
          symbolSize: 10,
        },
      ]}
    />
  );
}

function evenlySpaced<T>(values: T[], max = 6): T[] {
  if (values.length <= max) return values;
  const last = values.length - 1;
  const indexes = new Set<number>();
  for (let i = 0; i < max; i++) {
    indexes.add(Math.round((i * last) / (max - 1)));
  }
  return [...indexes].sort((a, b) => a - b).map((index) => values[index]);
}

export function SerieLine() {
  const { selectedId, fechaDesde, fechaHasta } = useVariablesStore();
  const { data: variables = [] } = useVariablesQuery();
  const { data, isPending, isError, error } = useSerieQuery(
    selectedId,
    fechaDesde,
    fechaHasta,
  );
  const selected = variables.find((item) => item.idVariable === selectedId);
  const serie = data?.detalle ?? [];

  if (isPending) return <ChartSkeleton />;
  if (isError) {
    return <EmptyChart message={error.message} />;
  }
  if (serie.length === 0) {
    return <EmptyChart message="Elegí una variable y un rango con datos." />;
  }

  const fechas = serie.map((punto) => punto.fecha);

  return (
    <ResponsiveLine
      data={[
        {
          id: selected?.descripcion ?? String(selectedId),
          data: serie.map((punto) => ({ x: punto.fecha, y: punto.valor })),
        },
      ]}
      theme={nivoTheme}
      colors={["#74ACDF"]}
      margin={{ top: 16, right: 24, bottom: 56, left: 72 }}
      xScale={{ type: "point" }}
      yScale={{ type: "linear", min: "auto", max: "auto", stacked: false }}
      axisBottom={{
        tickRotation: -45,
        tickSize: 0,
        tickPadding: 8,
        tickValues: evenlySpaced(fechas),
        format: (value) => formatDateAR(String(value)),
      }}
      axisLeft={{
        tickSize: 0,
        format: (value) => formatCompact(Number(value)),
      }}
      pointSize={serie.length > 60 ? 0 : 5}
      enableArea
      areaOpacity={0.12}
      useMesh
      enableGridX={false}
      tooltip={({ point }) => (
        <div className="rounded-lg border border-sky-200/20 bg-slate-900 px-3 py-2 text-xs text-slate-100">
          {formatDateAR(String(point.data.x))}: {formatNumber(Number(point.data.y))}
        </div>
      )}
    />
  );
}
