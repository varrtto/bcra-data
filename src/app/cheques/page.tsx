import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard";

export const metadata: Metadata = {
  title: "Cheques denunciados · BCRA",
  description:
    "Consulta y visualización de la API de Cheques Denunciados del BCRA.",
};

export default function ChequesPage() {
  return <Dashboard />;
}
