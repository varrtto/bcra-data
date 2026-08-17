"use client";

import dynamic from "next/dynamic";
import type { NodeProps } from "@nivo/treemap";
import { CATEGORY_COLORS } from "@/lib/classify";
import { nivoTheme, pieColors } from "@/lib/nivo-theme";
import type { EntidadCategoria, EntidadClasificada, LookupRecord, TreeNode } from "@/lib/types";

const ResponsivePie = dynamic(() => import("@nivo/pie").then((mod) => mod.ResponsivePie), {
  ssr: false,
  loading: () => <ChartSkeleton />,
});

const ResponsiveBar = dynamic(() => import("@nivo/bar").then((mod) => mod.ResponsiveBar), {
  ssr: false,
  loading: () => <ChartSkeleton />,
});

const ResponsiveTreeMapHtml = dynamic(
  () => import("@nivo/treemap").then((mod) => mod.ResponsiveTreeMapHtml),
  { ssr: false, loading: () => <ChartSkeleton /> },
);

function ChartSkeleton() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-slate-400">
      Cargando gráfico…
    </div>
  );
}

export function CategoryPie({ entidades }: { entidades: EntidadClasificada[] }) {
  const counts = entidades.reduce<Record<string, number>>((acc, entidad) => {
    acc[entidad.categoria] = (acc[entidad.categoria] ?? 0) + 1;
    return acc;
  }, {});

  const data = Object.entries(counts).map(([id, value]) => ({
    id,
    label: id,
    value,
    color: CATEGORY_COLORS[id as EntidadCategoria],
  }));

  return (
    <ResponsivePie
      data={data}
      theme={nivoTheme}
      colors={{ datum: "data.color" }}
      margin={{ top: 16, right: 16, bottom: 72, left: 16 }}
      innerRadius={0.58}
      padAngle={1.4}
      cornerRadius={6}
      activeOuterRadiusOffset={8}
      enableArcLinkLabels={false}
      arcLabelsSkipAngle={12}
      arcLabelsTextColor="#0B1220"
      legends={[
        {
          anchor: "bottom",
          direction: "column",
          translateY: 68,
          itemWidth: 220,
          itemHeight: 14,
          symbolSize: 10,
          itemsSpacing: 4,
        },
      ]}
    />
  );
}

function shortEntidadLabel(id: string) {
  return id
    .replace(/\s*\(\d+\)$/, "")
    .replace(/^BANCO\s+/i, "")
    .replace(/\s+S\.?A\.?U?\.?$/i, "");
}

function EntidadTreemapNode({
  node,
  borderWidth,
  enableLabel,
  enableParentLabel,
}: NodeProps<TreeNode>) {
  const showLabel =
    enableLabel && node.isLeaf && node.width > 72 && node.height > 28;
  const showParentLabel = enableParentLabel && node.isParent;

  return (
    <div
      style={{
        position: "absolute",
        top: node.y,
        left: node.x,
        width: node.width,
        height: node.height,
        boxSizing: "border-box",
        overflow: "hidden",
        background: node.color,
        border: `${borderWidth}px solid ${node.borderColor}`,
        display: "flex",
        flexDirection: "column",
      }}
      onMouseEnter={node.onMouseEnter}
      onMouseMove={node.onMouseMove}
      onMouseLeave={node.onMouseLeave}
      onClick={node.onClick}
    >
      {showParentLabel ? (
        <div
          style={{
            color: node.parentLabelTextColor,
            fontSize: 11,
            fontWeight: 600,
            lineHeight: 1.2,
            padding: "5px 8px 0",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            pointerEvents: "none",
          }}
        >
          {node.parentLabel}
        </div>
      ) : null}
      {showLabel ? (
        <span
          style={{
            margin: "auto",
            width: "100%",
            padding: "0 5px",
            color: node.labelTextColor,
            fontSize: 10,
            fontWeight: 600,
            lineHeight: 1.2,
            textAlign: "center",
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: node.height > 44 ? 2 : 1,
            WebkitBoxOrient: "vertical",
            pointerEvents: "none",
          }}
        >
          {node.label}
        </span>
      ) : null}
    </div>
  );
}

export function EntidadesTreemap({ entidades }: { entidades: EntidadClasificada[] }) {
  const grouped = entidades.reduce<Record<EntidadCategoria, EntidadClasificada[]>>(
    (acc, entidad) => {
      acc[entidad.categoria] = [...(acc[entidad.categoria] ?? []), entidad];
      return acc;
    },
    {} as Record<EntidadCategoria, EntidadClasificada[]>,
  );

  const data: TreeNode = {
    name: "Entidades",
    children: Object.entries(grouped).map(([categoria, banks]) => ({
      name: categoria,
      color: CATEGORY_COLORS[categoria as EntidadCategoria],
      children: banks.map((bank) => ({
        name: `${bank.denominacion} (${bank.codigoEntidad})`,
        loc: 1,
        color: CATEGORY_COLORS[bank.categoria],
      })),
    })),
  };

  return (
    <ResponsiveTreeMapHtml
      data={data}
      identity="name"
      value="loc"
      theme={nivoTheme}
      colors={(node) => (node.data as { color?: string }).color ?? "#74ACDF"}
      nodeOpacity={1}
      borderWidth={2}
      borderColor="#0B1220"
      innerPadding={2}
      outerPadding={1}
      orientLabel={false}
      enableLabel
      labelSkipSize={0}
      labelTextColor="#0B1220"
      parentLabelTextColor="#0B1220"
      parentLabelSize={22}
      parentLabelPadding={6}
      leavesOnly={false}
      enableParentLabel
      nodeComponent={EntidadTreemapNode as never}
      label={(node) => shortEntidadLabel(String(node.id))}
      tooltip={({ node }) => (
        <div className="rounded-lg border border-sky-200/20 bg-slate-900 px-3 py-2 text-xs text-slate-100">
          {node.isLeaf ? node.id : `${node.id}: ${node.value} entidades`}
        </div>
      )}
    />
  );
}

export function CausalesBar({ lookups }: { lookups: LookupRecord[] }) {
  const counts = lookups
    .flatMap((lookup) => lookup.result?.detalles ?? [])
    .reduce<Record<string, number>>((acc, detalle) => {
      acc[detalle.causal] = (acc[detalle.causal] ?? 0) + 1;
      return acc;
    }, {});

  const data = Object.entries(counts).map(([causal, cantidad]) => ({
    causal,
    cantidad,
  }));

  if (data.length === 0) {
    return <EmptyChart message="Consultá cheques denunciados para ver las causales." />;
  }

  return (
    <ResponsiveBar
      data={data}
      keys={["cantidad"]}
      indexBy="causal"
      theme={nivoTheme}
      colors={["#74ACDF"]}
      margin={{ top: 16, right: 16, bottom: 48, left: 48 }}
      padding={0.35}
      borderRadius={8}
      enableLabel={false}
      axisBottom={{
        tickRotation: data.length > 2 ? -18 : 0,
      }}
      axisLeft={{
        tickSize: 0,
        tickPadding: 8,
      }}
    />
  );
}

export function LookupStatusPie({ lookups }: { lookups: LookupRecord[] }) {
  const denunciados = lookups.filter((item) => item.result?.denunciado).length;
  const limpios = lookups.filter(
    (item) => item.result && !item.result.denunciado,
  ).length;
  const errores = lookups.filter((item) => item.error).length;

  const data = [
    { id: "Denunciados", label: "Denunciados", value: denunciados, color: "#EF6B6B" },
    { id: "Sin denuncia", label: "Sin denuncia", value: limpios, color: "#3D9B74" },
    { id: "Errores", label: "Errores", value: errores, color: "#D4A017" },
  ].filter((item) => item.value > 0);

  if (data.length === 0) {
    return <EmptyChart message="Todavía no hay consultas en esta sesión." />;
  }

  return (
    <ResponsivePie
      data={data}
      theme={nivoTheme}
      colors={pieColors}
      margin={{ top: 16, right: 16, bottom: 56, left: 16 }}
      innerRadius={0.62}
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

export function SucursalesBar({ lookups }: { lookups: LookupRecord[] }) {
  const latest = lookups.find((item) => item.result?.detalles?.length);
  const data =
    latest?.result?.detalles.map((detalle) => ({
      sucursal: `Suc. ${detalle.sucursal}`,
      cuentas: 1,
      causal: detalle.causal,
    })) ?? [];

  if (data.length === 0) {
    return <EmptyChart message="Un cheque con varios detalles muestra sucursales acá." />;
  }

  return (
    <ResponsiveBar
      data={data}
      keys={["cuentas"]}
      indexBy="sucursal"
      theme={nivoTheme}
      colors={["#8B7CF6"]}
      margin={{ top: 16, right: 12, bottom: 56, left: 36 }}
      padding={0.3}
      borderRadius={6}
      enableLabel={false}
      tooltip={({ indexValue, data: datum }) => (
        <div className="rounded-lg border border-sky-200/20 bg-slate-900 px-3 py-2 text-xs text-slate-100">
          {indexValue}: {datum.causal}
        </div>
      )}
      axisBottom={{ tickRotation: -40 }}
      axisLeft={{ tickSize: 0 }}
    />
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center px-6 text-center text-sm text-slate-400">
      {message}
    </div>
  );
}
