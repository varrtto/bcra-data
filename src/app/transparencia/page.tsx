import type { Metadata } from "next";
import { TransparenciaDashboard } from "@/components/transparencia/dashboard";

export const metadata: Metadata = {
  title: "Régimen de transparencia · BCRA",
  description:
    "Comparación de productos financieros informados por las entidades en el Régimen de Transparencia del BCRA.",
};

export default function TransparenciaPage() {
  return <TransparenciaDashboard />;
}
