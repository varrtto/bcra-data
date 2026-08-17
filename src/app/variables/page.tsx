import type { Metadata } from "next";
import { VariablesDashboard } from "@/components/variables/dashboard";

export const metadata: Metadata = {
  title: "Principales variables · BCRA",
  description:
    "Catálogo y evolución de las estadísticas monetarias v4.0 del Banco Central.",
};

export default function VariablesPage() {
  return <VariablesDashboard />;
}
