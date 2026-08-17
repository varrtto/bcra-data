"use client";

import { formatMilesPesos, formatPeriodo, formatPesos } from "@/lib/bcra";
import { situacionColor, situacionLabel } from "@/lib/deudores/situacion";
import type { DeudoresLookup } from "@/lib/deudores/types";
import { nivoTheme } from "@/lib/nivo-theme";
import dynamic from "next/dynamic";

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

export function SituacionPie({ current }: { current: DeudoresLookup | null }) {
  const entidades = current?.deudas?.periodos[0]?.entidades ?? [];
  const counts = entidades.reduce<Record<number, number>>((acc, item) => {
    acc[item.situacion] = (acc[item.situacion] ?? 0) + 1;
    return acc;
  }, {});

  const data = Object.entries(counts).map(([situacion, value]) => ({
    id: situacionLabel(Number(situacion)),
    label: situacionLabel(Number(situacion)),
    value,
    color: situacionColor(Number(situacion)),
  }));

  if (data.length === 0) {
    return <EmptyChart message="Consultá un CUIT para ver la situación vigente." />;
  }

  return (
    <ResponsivePie
      data={data}
      theme={nivoTheme}
      colors={{ datum: "data.color" }}
      margin={{ top: 16, right: 16, bottom: 64, left: 16 }}
      innerRadius={0.58}
      padAngle={1.4}
      cornerRadius={6}
      enableArcLinkLabels={false}
      arcLabelsTextColor="#0B1220"
      legends={[
        {
          anchor: "bottom",
          direction: "column",
          translateY: 58,
          itemWidth: 180,
          itemHeight: 14,
          symbolSize: 10,
        },
      ]}
    />
  );
}

export function DeudaPorEntidadBar({ current }: { current: DeudoresLookup | null }) {
  const entidades = [...(current?.deudas?.periodos[0]?.entidades ?? [])]
    .sort((a, b) => b.monto - a.monto)
    .slice(0, 10)
    .map((item) => ({
      entidad: shortenName(item.entidad),
      monto: item.monto,
      full: item.entidad,
    }));

  if (entidades.length === 0) {
    return <EmptyChart message="No hay deuda vigente informada para esta identificación." />;
  }

  return (
    <ResponsiveBar
      data={entidades}
      keys={["monto"]}
      indexBy="entidad"
      theme={nivoTheme}
      colors={["#74ACDF"]}
      margin={{ top: 16, right: 16, bottom: 72, left: 56 }}
      padding={0.3}
      borderRadius={6}
      enableLabel={false}
      axisBottom={{ tickRotation: -28 }}
      axisLeft={{
        tickSize: 0,
        format: (value) => formatMilesPesos(Number(value)),
      }}
      tooltip={({ data }) => (
        <div className="rounded-lg border border-sky-200/20 bg-slate-900 px-3 py-2 text-xs text-slate-100">
          {data.full}: {formatMilesPesos(Number(data.monto))} miles $
        </div>
      )}
    />
  );
}

export function HistorialLine({ current }: { current: DeudoresLookup | null }) {
  const periodos = [...(current?.historicas?.periodos ?? [])].sort((a, b) =>
    a.periodo.localeCompare(b.periodo),
  );

  if (periodos.length === 0) {
    return (
      <EmptyChart message={current?.errors.historicas ?? "Sin historial de 24 meses."} />
    );
  }

  const data = [
    {
      id: "Deuda total",
      data: periodos.map((periodo) => ({
        x: formatPeriodo(periodo.periodo),
        y: periodo.entidades.reduce((sum, item) => sum + item.monto, 0),
      })),
    },
  ];

  return (
    <ResponsiveLine
      data={data}
      theme={nivoTheme}
      colors={["#74ACDF"]}
      margin={{ top: 16, right: 24, bottom: 56, left: 56 }}
      xScale={{ type: "point" }}
      yScale={{ type: "linear", min: 0, max: "auto", stacked: false }}
      axisBottom={{ tickRotation: -45 }}
      axisLeft={{
        tickSize: 0,
        format: (value) => formatMilesPesos(Number(value)),
      }}
      pointSize={6}
      pointColor="#0B1220"
      pointBorderWidth={2}
      pointBorderColor="#74ACDF"
      enableArea
      areaOpacity={0.12}
      useMesh
      enableGridX={false}
    />
  );
}

export function ChequesCausalesPie({ current }: { current: DeudoresLookup | null }) {
  const causales = current?.chequesRechazados?.causales ?? [];
  const data = causales.map((causal) => ({
    id: causal.causal,
    label: causal.causal,
    value: causal.entidades.reduce(
      (sum, entidad) => sum + entidad.detalle.length,
      0,
    ),
  }));

  if (data.length === 0) {
    return (
      <EmptyChart
        message={
          current?.errors.chequesRechazados ??
          "No hay cheques rechazados para esta identificación."
        }
      />
    );
  }

  return (
    <ResponsivePie
      data={data}
      theme={nivoTheme}
      colors={["#EF6B6B", "#D4A017", "#8B7CF6"]}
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
          itemWidth: 140,
          itemHeight: 16,
          symbolSize: 10,
        },
      ]}
    />
  );
}

export function flattenRejectedCheques(current: DeudoresLookup | null) {
  return (
    current?.chequesRechazados?.causales.flatMap((causal) =>
      causal.entidades.flatMap((entidad) =>
        entidad.detalle.map((detalle) => ({
          ...detalle,
          causal: causal.causal,
          entidad: entidad.entidad,
        })),
      ),
    ) ?? []
  );
}

export function formatChequeMonto(value: number) {
  return formatPesos(value);
}

function shortenName(name: string) {
  return name.length > 22 ? `${name.slice(0, 20)}…` : name;
}
