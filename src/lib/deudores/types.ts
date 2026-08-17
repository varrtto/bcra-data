export type DeudaEntidad = {
  entidad: string;
  situacion: number;
  fechaSit1?: string | null;
  monto: number;
  diasAtrasoPago?: number;
  refinanciaciones?: boolean;
  recategorizacionOblig?: boolean;
  situacionJuridica?: boolean;
  irrecDisposicionTecnica?: boolean;
  enRevision: boolean;
  procesoJud: boolean;
};

export type DeudaPeriodo = {
  periodo: string;
  entidades: DeudaEntidad[];
};

export type DeudasResult = {
  identificacion: number;
  denominacion: string;
  periodos: DeudaPeriodo[];
};

export type HistoricaEntidad = {
  entidad: string;
  situacion: number;
  monto: number;
  enRevision: boolean;
  procesoJud: boolean;
};

export type HistoricaPeriodo = {
  periodo: string;
  entidades: HistoricaEntidad[];
};

export type HistoricasResult = {
  identificacion: number;
  denominacion: string;
  periodos: HistoricaPeriodo[];
};

export type ChequeRechazadoDetalle = {
  nroCheque: number;
  fechaRechazo: string;
  monto: number;
  fechaPago: string | null;
  fechaPagoMulta: string | null;
  estadoMulta: string | null;
  ctaPersonal: boolean;
  denomJuridica: string | null;
  enRevision: boolean;
  procesoJud: boolean;
};

export type ChequeRechazadoEntidad = {
  entidad: number;
  detalle: ChequeRechazadoDetalle[];
};

export type ChequeRechazadoCausal = {
  causal: string;
  entidades: ChequeRechazadoEntidad[];
};

export type ChequesRechazadosResult = {
  identificacion: number;
  denominacion: string;
  causales: ChequeRechazadoCausal[];
};

export type DeudoresLookup = {
  identificacion: number;
  denominacion: string;
  deudas: DeudasResult | null;
  historicas: HistoricasResult | null;
  chequesRechazados: ChequesRechazadosResult | null;
  errors: {
    deudas?: string;
    historicas?: string;
    chequesRechazados?: string;
  };
};

export type DeudoresHistoryItem = {
  id: string;
  queriedAt: string;
  identificacion: number;
  denominacion?: string;
  error?: string;
};
