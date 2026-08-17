"use client";

import dynamic from "next/dynamic";
import { formatDateAR, formatRate } from "@/lib/bcra";
import {
  METALES,
  PRINCIPALES_DIVISAS,
  type CotizacionDetalle,
  type EvolucionPunto,
} from "@/lib/cambiarias/types";
import { nivoTheme } from "@/lib/nivo-theme";
import { useCotizacionesQuery, useEvolucionQuery } from "@/lib/query";
import { useCambiariasStore } from "@/store/use-cambiarias-store";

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

export function CotizacionesBar() {
  const fecha = useCambiariasStore((state) => state.fecha);
  const { data: cotizacion, isPending } = useCotizacionesQuery(fecha);
  const detalle = cotizacion?.detalle ?? [];

  const data = PRINCIPALES_DIVISAS.map((codigo) => {
    const item = detalle.find((row) => row.codigoMoneda === codigo);
    return item
      ? {
          moneda: codigo,
          pesos: item.tipoCotizacion,
          descripcion: item.descripcion,
        }
      : null;
  }).filter((item): item is NonNullable<typeof item> => Boolean(item && item.pesos > 0));

  if (isPending) return <ChartSkeleton />;
  if (data.length === 0) {
    return (
      <EmptyChart message="No hay cotizaciones para esa fecha (fines de semana y feriados suelen venir vacíos)." />
    );
  }

  return (
    <ResponsiveBar
      data={data}
      keys={["pesos"]}
      indexBy="moneda"
      theme={nivoTheme}
      colors={["#74ACDF"]}
      margin={{ top: 16, right: 16, bottom: 48, left: 64 }}
      padding={0.28}
      borderRadius={6}
      enableLabel={false}
      axisLeft={{
        tickSize: 0,
        format: (value) => formatRate(Number(value), 0),
      }}
      tooltip={({ data: datum }) => (
        <div className="rounded-lg border border-sky-200/20 bg-slate-900 px-3 py-2 text-xs text-slate-100">
          {datum.descripcion}: $ {formatRate(Number(datum.pesos), 4)}
        </div>
      )}
    />
  );
}

export function PaseBar() {
  const fecha = useCambiariasStore((state) => state.fecha);
  const { data: cotizacion, isPending } = useCotizacionesQuery(fecha);
  const data = (cotizacion?.detalle ?? [])
    .filter(
      (item) =>
        item.tipoPase > 0 &&
        item.codigoMoneda !== "ARS" &&
        !METALES.has(item.codigoMoneda),
    )
    .sort((a, b) => b.tipoPase - a.tipoPase)
    .slice(0, 12)
    .map((item) => ({
      moneda: item.codigoMoneda,
      pase: item.tipoPase,
      descripcion: item.descripcion,
    }));

  if (isPending) return <ChartSkeleton />;
  if (data.length === 0) {
    return <EmptyChart message="No hay pases a dólar para graficar." />;
  }

  return (
    <ResponsiveBar
      data={data}
      keys={["pase"]}
      indexBy="moneda"
      theme={nivoTheme}
      colors={["#D4A017"]}
      margin={{ top: 16, right: 16, bottom: 48, left: 48 }}
      padding={0.28}
      borderRadius={6}
      enableLabel={false}
      axisLeft={{
        tickSize: 0,
        format: (value) => formatRate(Number(value), 2),
      }}
      tooltip={({ data: datum }) => (
        <div className="rounded-lg border border-sky-200/20 bg-slate-900 px-3 py-2 text-xs text-slate-100">
          {datum.descripcion}: {formatRate(Number(datum.pase), 6)} USD
        </div>
      )}
    />
  );
}

export function EvolucionLine() {
  const { moneda, fechaDesde, fechaHasta } = useCambiariasStore();
  const { data, isPending, isError, error } = useEvolucionQuery(
    moneda,
    fechaDesde,
    fechaHasta,
  );
  const evolucion = data?.results ?? [];

  if (isPending) return <ChartSkeleton />;
  if (isError) {
    return <EmptyChart message={error.message} />;
  }

  const points = serieFromEvolucion(evolucion);
  if (points.length === 0) {
    return <EmptyChart message="Elegí un rango con días hábiles para ver la serie." />;
  }

  return (
    <ResponsiveLine
      data={[{ id: moneda, data: points }]}
      theme={nivoTheme}
      colors={["#74ACDF"]}
      margin={{ top: 16, right: 24, bottom: 56, left: 64 }}
      xScale={{ type: "point" }}
      yScale={{ type: "linear", min: "auto", max: "auto", stacked: false }}
      axisBottom={{ tickRotation: -45 }}
      axisLeft={{
        tickSize: 0,
        format: (value) => formatRate(Number(value), 0),
      }}
      pointSize={points.length > 40 ? 0 : 6}
      pointColor="#0B1220"
      pointBorderWidth={2}
      pointBorderColor="#74ACDF"
      enableArea
      areaOpacity={0.12}
      useMesh
      enableGridX={false}
      tooltip={({ point }) => (
        <div className="rounded-lg border border-sky-200/20 bg-slate-900 px-3 py-2 text-xs text-slate-100">
          {formatDateAR(String(point.data.x))}: $ {formatRate(Number(point.data.y), 4)}
        </div>
      )}
    />
  );
}

function serieFromEvolucion(evolucion: EvolucionPunto[]) {
  return evolucion.flatMap((punto) => {
    const detalle: CotizacionDetalle | undefined = punto.detalle[0];
    if (!detalle) return [];
    return [{ x: punto.fecha, y: detalle.tipoCotizacion }];
  });
}
