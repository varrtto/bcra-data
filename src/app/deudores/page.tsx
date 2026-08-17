import type { Metadata } from "next";
import { DeudoresDashboard } from "@/components/deudores/dashboard";

export const metadata: Metadata = {
  title: "Central de deudores · BCRA",
  description:
    "Consulta y visualización de deudas, historial de 24 meses y cheques rechazados del BCRA.",
};

export default function DeudoresPage() {
  return <DeudoresDashboard />;
}
