import type { BcraResponse } from "@/lib/types";

export const BCRA_HEADERS = {
  Accept: "application/json",
  "User-Agent": "bcra-data/1.0",
};

export async function fetchBcra<T>(
  url: string,
  init?: RequestInit,
): Promise<{ status: number; payload: BcraResponse<T> | null; error?: string }> {
  try {
    const response = await fetch(url, {
      ...init,
      headers: {
        ...BCRA_HEADERS,
        ...init?.headers,
      },
    });

    const payload = (await response.json()) as BcraResponse<T>;
    const error = payload.errorMessages?.join(" ");

    if (!response.ok || payload.status !== 200 || payload.results == null) {
      return {
        status: response.status || payload.status || 502,
        payload,
        error:
          error ||
          (payload.status === 404
            ? "No se encontró datos para la identificación ingresada."
            : "No se pudo consultar la API del BCRA."),
      };
    }

    return { status: 200, payload };
  } catch {
    return {
      status: 502,
      payload: null,
      error: "Error de red al consultar la API del BCRA.",
    };
  }
}

export function formatCuit(value: string | number) {
  const digits = String(value).replace(/\D/g, "");
  if (digits.length !== 11) return digits;
  return `${digits.slice(0, 2)}-${digits.slice(2, 10)}-${digits.slice(10)}`;
}

export function formatPeriodo(periodo: string) {
  if (periodo.length !== 6) return periodo;
  return `${periodo.slice(0, 4)}-${periodo.slice(4)}`;
}

export function formatMilesPesos(value: number) {
  return new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatPesos(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

export function toIsoDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(isoDate: string, days: number) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year, (month ?? 1) - 1, day ?? 1);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

export function formatDateAR(value: string | null | undefined) {
  if (!value) return "—";
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

export function formatRate(value: number, digits = 4) {
  const maximumFractionDigits = Math.min(20, Math.max(0, digits));
  const minimumFractionDigits = Math.min(2, maximumFractionDigits);

  return new Intl.NumberFormat("es-AR", {
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(value);
}

export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function formatNumber(value: number, digits?: number) {
  const abs = Math.abs(value);
  const maximumFractionDigits =
    digits ?? (abs >= 100 ? 0 : abs >= 10 ? 2 : 4);

  return new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: Math.min(20, Math.max(0, maximumFractionDigits)),
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatCompact(value: number) {
  return new Intl.NumberFormat("es-AR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}
