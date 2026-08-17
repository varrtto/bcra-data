export type VariableMonetaria = {
  idVariable: number;
  descripcion: string;
  categoria: string;
  tipoSerie: string;
  periodicidad: string;
  unidadExpresion: string;
  moneda: string;
  primerFechaInformada: string;
  ultFechaInformada: string;
  ultValorInformado: number;
};

export type SeriePunto = {
  fecha: string;
  valor: number;
};

export type SerieResult = {
  idVariable: number;
  count: number;
  detalle: SeriePunto[];
};

export type Metodologia = {
  id: number;
  detalle: string;
};

export const PERIODICIDAD_LABEL: Record<string, string> = {
  D: "Diaria",
  M: "Mensual",
  T: "Trimestral",
  Q: "Trimestral",
};

export const MONEDA_LABEL: Record<string, string> = {
  ML: "Moneda local",
  ME: "Moneda extranjera",
  MEyML: "Local y extranjera",
  ARS: "Pesos",
  USD: "Dólares",
};

export const FEATURED_VARIABLES = [
  { idVariable: 1, label: "Reservas" },
  { idVariable: 4, label: "TC minorista" },
  { idVariable: 5, label: "TC mayorista" },
  { idVariable: 7, label: "BADLAR" },
  { idVariable: 15, label: "Base monetaria" },
] as const;
