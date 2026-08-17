export type ProductoSlug =
  | "cajas-ahorros"
  | "paquetes"
  | "plazos-fijos"
  | "prendarios"
  | "hipotecarios"
  | "personales"
  | "tarjetas";

export type ProductoConfig = {
  slug: ProductoSlug;
  path: string;
  title: string;
  rateKey?: string;
  rateLabel?: string;
  preferHighRate?: boolean;
  groupKey?: string;
  groupLabel?: string;
};

export type ProductoItem = {
  codigoEntidad: number;
  descripcionEntidad: string;
  fechaInformacion: string;
  nombreCompleto?: string | null;
  nombreCorto?: string | null;
  [key: string]: string | number | boolean | null | undefined;
};

export const PRODUCTOS: ProductoConfig[] = [
  {
    slug: "cajas-ahorros",
    path: "CajasAhorros",
    title: "Cajas de ahorro",
    groupKey: "procesoSimplificadoDebidaDiligencia",
    groupLabel: "Debida diligencia simplificada",
  },
  {
    slug: "paquetes",
    path: "PaquetesProductos",
    title: "Paquetes",
    rateKey: "comisionMaximaMantenimiento",
    rateLabel: "Comisión máx. mantenimiento",
    groupKey: "segmento",
    groupLabel: "Segmento",
  },
  {
    slug: "plazos-fijos",
    path: "PlazosFijos",
    title: "Plazos fijos",
    rateKey: "tasaEfectivaAnualMinima",
    rateLabel: "TEA mínima",
    preferHighRate: true,
    groupKey: "canalConstitucion",
    groupLabel: "Canal",
  },
  {
    slug: "prendarios",
    path: "Prestamos/Prendarios",
    title: "Préstamos prendarios",
    rateKey: "tasaEfectivaAnualMaxima",
    rateLabel: "TEA máxima",
    groupKey: "tipoTasa",
    groupLabel: "Tipo de tasa",
  },
  {
    slug: "hipotecarios",
    path: "Prestamos/Hipotecarios",
    title: "Préstamos hipotecarios",
    rateKey: "tasaEfectivaAnualMaxima",
    rateLabel: "TEA máxima",
    groupKey: "tipoTasa",
    groupLabel: "Tipo de tasa",
  },
  {
    slug: "personales",
    path: "Prestamos/Personales",
    title: "Préstamos personales",
    rateKey: "tasaEfectivaAnualMaxima",
    rateLabel: "TEA máxima",
    groupKey: "tipoTasa",
    groupLabel: "Tipo de tasa",
  },
  {
    slug: "tarjetas",
    path: "TarjetasCredito",
    title: "Tarjetas de crédito",
    rateKey: "tasaEfectivaAnualMaximaFinanciacion",
    rateLabel: "TEA financiación",
    groupKey: "segmento",
    groupLabel: "Segmento",
  },
];

export function productoBySlug(slug: string) {
  return PRODUCTOS.find((item) => item.slug === slug);
}

export function numericField(item: ProductoItem, key?: string) {
  if (!key) return null;
  const value = item[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
