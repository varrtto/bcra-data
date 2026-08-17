import type { Metadata } from "next";
import { CambiariasDashboard } from "@/components/cambiarias/dashboard";

export const metadata: Metadata = {
  title: "Estadísticas cambiarias · BCRA",
  description:
    "Cotizaciones de divisas, maestro ISO y evolución de monedas publicadas por el BCRA.",
};

export default function CambiariasPage() {
  return <CambiariasDashboard />;
}
