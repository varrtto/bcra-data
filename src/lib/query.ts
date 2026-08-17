"use client";

import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { CotizacionesResult, Divisa, EvolucionPunto } from "@/lib/cambiarias/types";
import type { DeudoresLookup } from "@/lib/deudores/types";
import type { ProductoItem, ProductoSlug } from "@/lib/transparencia/types";
import type { ChequeDenunciado, EntidadClasificada } from "@/lib/types";
import type { Metodologia, SeriePunto, VariableMonetaria } from "@/lib/variables/types";
import { useChequesStore } from "@/store/use-cheques-store";
import { useDeudoresStore } from "@/store/use-deudores-store";

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  const payload = (await response.json()) as T & { error?: string };
  if (!response.ok || payload.error) {
    throw new Error(payload.error || "No se pudo consultar la API del BCRA.");
  }
  return payload;
}

async function fetchCheque(codigo: number, numero: number) {
  const payload = await fetchJson<{ results?: ChequeDenunciado }>(
    `/api/denunciados/${codigo}/${numero}`,
  );
  if (!payload.results) {
    throw new Error("No se pudo consultar el cheque.");
  }
  return payload.results;
}

async function fetchDeudor(digits: string) {
  return fetchJson<DeudoresLookup>(`/api/deudores/${digits}`);
}

export function useEntidadesQuery() {
  return useQuery({
    queryKey: ["entidades"],
    queryFn: async () => {
      const payload = await fetchJson<{ results?: EntidadClasificada[] }>(
        "/api/entidades",
      );
      if (!payload.results) {
        throw new Error("No se pudieron cargar las entidades.");
      }
      return payload.results;
    },
    staleTime: 60 * 60 * 1000,
  });
}

export function useLookupCheque() {
  const queryClient = useQueryClient();
  const selectedCodigoEntidad = useChequesStore((state) => state.selectedCodigoEntidad);
  const chequeNumber = useChequesStore((state) => state.chequeNumber);
  const setSelectedCodigoEntidad = useChequesStore(
    (state) => state.setSelectedCodigoEntidad,
  );
  const setChequeNumber = useChequesStore((state) => state.setChequeNumber);
  const setCurrent = useChequesStore((state) => state.setCurrent);
  const setLookingUp = useChequesStore((state) => state.setLookingUp);
  const pushLookup = useChequesStore((state) => state.pushLookup);

  async function lookupCheque(codigoEntidad?: number, numeroCheque?: number) {
    const codigo = codigoEntidad ?? selectedCodigoEntidad;
    const numero = numeroCheque ?? Number(chequeNumber);

    if (!codigo || !Number.isFinite(numero) || numero <= 0) {
      setCurrent(null, "Elegí una entidad y un número de cheque válido.");
      return;
    }

    setSelectedCodigoEntidad(codigo);
    setChequeNumber(String(numero));

    const queryKey = ["cheques", "denunciado", codigo, numero] as const;
    const cached = queryClient.getQueryData<ChequeDenunciado>(queryKey);

    const apply = (result: ChequeDenunciado) => {
      setCurrent(result);
      pushLookup({
        id: `${codigo}-${numero}-${Date.now()}`,
        queriedAt: new Date().toISOString(),
        codigoEntidad: codigo,
        numeroCheque: numero,
        denominacionEntidad: result.denominacionEntidad,
        result,
      });
    };

    if (cached) {
      apply(cached);
      return;
    }

    setCurrent(null);
    setLookingUp(true);
    try {
      const result = await queryClient.fetchQuery({
        queryKey,
        queryFn: () => fetchCheque(codigo, numero),
      });
      apply(result);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "No se pudo consultar el cheque.";
      setCurrent(null, message);
      pushLookup({
        id: `${codigo}-${numero}-${Date.now()}`,
        queriedAt: new Date().toISOString(),
        codigoEntidad: codigo,
        numeroCheque: numero,
        result: null,
        error: message,
      });
    } finally {
      setLookingUp(false);
    }
  }

  return { lookupCheque };
}

export function useLookupDeudor() {
  const queryClient = useQueryClient();
  const identificacion = useDeudoresStore((state) => state.identificacion);
  const setIdentificacion = useDeudoresStore((state) => state.setIdentificacion);
  const setCurrent = useDeudoresStore((state) => state.setCurrent);
  const setLookingUp = useDeudoresStore((state) => state.setLookingUp);
  const pushHistory = useDeudoresStore((state) => state.pushHistory);

  async function lookup(value?: string) {
    const digits = (value ?? identificacion).replace(/\D/g, "");
    if (!/^\d{11}$/.test(digits)) {
      setCurrent(null, "Ingresá un CUIT, CUIL o CDI de 11 dígitos.");
      return;
    }

    setIdentificacion(digits);

    const queryKey = ["deudores", digits] as const;
    const cached = queryClient.getQueryData<DeudoresLookup>(queryKey);

    const apply = (payload: DeudoresLookup) => {
      setCurrent(payload);
      pushHistory({
        id: `${digits}-${Date.now()}`,
        queriedAt: new Date().toISOString(),
        identificacion: payload.identificacion,
        denominacion: payload.denominacion,
      });
    };

    if (cached) {
      apply(cached);
      return;
    }

    setCurrent(null);
    setLookingUp(true);
    try {
      const payload = await queryClient.fetchQuery({
        queryKey,
        queryFn: () => fetchDeudor(digits),
      });
      apply(payload);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo consultar la Central de Deudores.";
      setCurrent(null, message);
      pushHistory({
        id: `${digits}-${Date.now()}`,
        queriedAt: new Date().toISOString(),
        identificacion: Number(digits),
        error: message,
      });
    } finally {
      setLookingUp(false);
    }
  }

  return { lookup };
}

export function useDivisasQuery() {
  return useQuery({
    queryKey: ["cambiarias", "divisas"],
    queryFn: async () => {
      const payload = await fetchJson<{ results?: Divisa[] }>(
        "/api/cambiarias/divisas",
      );
      if (!payload.results) {
        throw new Error("No se pudo cargar el maestro de divisas.");
      }
      return payload.results;
    },
    staleTime: 60 * 60 * 1000,
  });
}

export function useCotizacionesQuery(fecha: string) {
  return useQuery({
    queryKey: ["cambiarias", "cotizaciones", fecha || "latest"],
    queryFn: async () => {
      const url = fecha
        ? `/api/cambiarias/cotizaciones?fecha=${fecha}`
        : "/api/cambiarias/cotizaciones";
      const payload = await fetchJson<{ results?: CotizacionesResult }>(url);
      if (!payload.results) {
        throw new Error("No se pudieron obtener las cotizaciones.");
      }
      return payload.results;
    },
    placeholderData: keepPreviousData,
  });
}

export function useEvolucionQuery(
  moneda: string,
  fechaDesde: string,
  fechaHasta: string,
) {
  return useQuery({
    queryKey: ["cambiarias", "evolucion", moneda, fechaDesde, fechaHasta],
    queryFn: async () => {
      const query = new URLSearchParams();
      if (fechaDesde) query.set("fechadesde", fechaDesde);
      if (fechaHasta) query.set("fechahasta", fechaHasta);
      const payload = await fetchJson<{
        results?: EvolucionPunto[];
        count?: number;
      }>(`/api/cambiarias/evolucion/${moneda}?${query.toString()}`);
      if (!payload.results) {
        throw new Error("No se pudo obtener la evolución.");
      }
      return {
        results: payload.results,
        count: payload.count ?? payload.results.length,
      };
    },
    placeholderData: keepPreviousData,
  });
}

export function useVariablesQuery() {
  return useQuery({
    queryKey: ["variables"],
    queryFn: async () => {
      const payload = await fetchJson<{ results?: VariableMonetaria[] }>(
        "/api/monetarias",
      );
      if (!payload.results) {
        throw new Error("No se pudo cargar el catálogo.");
      }
      return payload.results;
    },
    staleTime: 60 * 60 * 1000,
  });
}

export function useSerieQuery(
  idVariable: number,
  fechaDesde: string,
  fechaHasta: string,
) {
  return useQuery({
    queryKey: ["variables", "serie", idVariable, fechaDesde, fechaHasta],
    queryFn: async () => {
      const query = new URLSearchParams();
      if (fechaDesde) query.set("desde", fechaDesde);
      if (fechaHasta) query.set("hasta", fechaHasta);
      const payload = await fetchJson<{
        detalle?: SeriePunto[];
        count?: number;
      }>(`/api/monetarias/${idVariable}?${query.toString()}`);
      if (!payload.detalle) {
        throw new Error("No se pudo obtener la serie.");
      }
      return {
        detalle: payload.detalle,
        count: payload.count ?? payload.detalle.length,
      };
    },
    placeholderData: keepPreviousData,
  });
}

export function useMetodologiaQuery(idVariable: number) {
  return useQuery({
    queryKey: ["variables", "metodologia", idVariable],
    queryFn: async () => {
      const response = await fetch(`/api/monetarias/${idVariable}/metodologia`);
      if (!response.ok) return null;
      const payload = (await response.json()) as { results?: Metodologia[] };
      return payload.results?.[0] ?? null;
    },
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useProductosQuery(
  producto: ProductoSlug,
  codigoEntidad: number | null,
) {
  return useQuery({
    queryKey: ["transparencia", producto, codigoEntidad],
    queryFn: async () => {
      const query =
        codigoEntidad != null ? `?codigoEntidad=${codigoEntidad}` : "";
      const payload = await fetchJson<{ results?: ProductoItem[] }>(
        `/api/transparencia/${producto}${query}`,
      );
      if (!payload.results) {
        throw new Error("No se pudieron obtener los productos.");
      }
      return payload.results;
    },
    placeholderData: keepPreviousData,
  });
}
