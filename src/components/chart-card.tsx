import type { ReactNode } from "react";

export function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-white/8 bg-card/80 p-5 shadow-panel backdrop-blur">
      <header className="mb-3">
        <h2 className="font-serif text-lg tracking-tight text-white">{title}</h2>
        {subtitle ? <p className="mt-1 text-sm text-slate-400">{subtitle}</p> : null}
      </header>
      <div className="h-[320px]">{children}</div>
    </section>
  );
}
