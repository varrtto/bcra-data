export type Divisa = {
  codigo: string;
  denominacion: string;
};

export type CotizacionDetalle = {
  codigoMoneda: string;
  descripcion: string;
  tipoPase: number;
  tipoCotizacion: number;
};

export type CotizacionesResult = {
  fecha: string | null;
  detalle: CotizacionDetalle[];
};

export type EvolucionPunto = {
  fecha: string;
  detalle: CotizacionDetalle[];
};

export type EvolucionResult = {
  count: number;
  results: EvolucionPunto[];
};

export const PRINCIPALES_DIVISAS = [
  "USD",
  "EUR",
  "BRL",
  "GBP",
  "CNY",
  "JPY",
  "CLP",
  "UYU",
  "CAD",
  "CHF",
  "AUD",
  "MXP",
] as const;

export const METALES = new Set(["XAU", "XAG"]);
