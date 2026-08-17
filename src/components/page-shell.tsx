import type { ReactNode } from "react";
import { Header } from "@/components/header";

export function PageShell({
  kicker,
  title,
  docsHref,
  children,
}: {
  kicker: string;
  title: string;
  docsHref?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-full bg-navy text-slate-100">
      <Header kicker={kicker} title={title} docsHref={docsHref} />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        {children}
      </main>
      <footer className="border-t border-white/8 px-4 py-6 text-center text-xs text-slate-500">
        Datos provistos por el BCRA sin alteraciones. Esta app no es un
        servicio oficial.
      </footer>
    </div>
  );
}
