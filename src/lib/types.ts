export type Entidad = {
  codigoEntidad: number;
  denominacion: string;
};

export type EntidadCategoria =
  | "Público nacional"
  | "Público provincial / municipal"
  | "Privado nacional"
  | "Extranjero"
  | "Cooperativo";

export type EntidadClasificada = Entidad & {
  categoria: EntidadCategoria;
};

export type ChequeDetalle = {
  sucursal: number;
  numeroCuenta: number;
  causal: string;
};

export type ChequeDenunciado = {
  numeroCheque: number;
  denunciado: boolean;
  fechaProcesamiento: string;
  denominacionEntidad: string;
  detalles: ChequeDetalle[];
};

export type BcraResponse<T> = {
  status: number;
  results?: T;
  errorMessages?: string[];
  metadata?: {
    resultset?: {
      count?: number;
      offset?: number;
      limit?: number;
    };
  };
};

export type LookupRecord = {
  id: string;
  queriedAt: string;
  codigoEntidad: number;
  numeroCheque: number;
  denominacionEntidad?: string;
  result: ChequeDenunciado | null;
  error?: string;
};

export type TreeNode = {
  name: string;
  loc?: number;
  color?: string;
  children?: TreeNode[];
};
