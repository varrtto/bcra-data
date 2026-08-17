import { Building2, Landmark, Search, ShieldAlert } from "lucide-react";
import type { EntidadClasificada, LookupRecord } from "@/lib/types";

export function KpiRow({
  entidades,
  lookups,
}: {
  entidades: EntidadClasificada[];
  lookups: LookupRecord[];
}) {
  const publicCount = entidades.filter((item) =>
    item.categoria.startsWith("Público"),
  ).length;
  const denunciados = lookups.filter((item) => item.result?.denunciado).length;
  const lastDate = lookups.find((item) => item.result?.fechaProcesamiento)
    ?.result?.fechaProcesamiento;

  const cards = [
    {
      label: "Entidades",
      value: entidades.length || "—",
      hint: "Listado oficial BCRA",
      icon: Building2,
    },
    {
      label: "Públicas",
      value: publicCount || "—",
      hint: "Nacionales, provinciales y municipales",
      icon: Landmark,
    },
    {
      label: "Consultas",
      value: lookups.length,
      hint: "Historial local de esta sesión",
      icon: Search,
    },
    {
      label: "Denunciados",
      value: denunciados,
      hint: lastDate ? `Procesado ${formatDate(lastDate)}` : "Según consultas realizadas",
      icon: ShieldAlert,
    },
  ];

  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <article
          key={card.label}
          className="rounded-2xl border border-white/8 bg-card/80 p-4 shadow-panel"
        >
          <div className="flex items-start justify-between">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
              {card.label}
            </p>
            <card.icon className="h-4 w-4 text-celeste" />
          </div>
          <p className="mt-3 font-serif text-3xl text-white">{card.value}</p>
          <p className="mt-1 text-sm text-slate-400">{card.hint}</p>
        </article>
      ))}
    </section>
  );
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}
