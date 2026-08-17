import type { Entidad, EntidadCategoria, EntidadClasificada } from "./types";

const FOREIGN_MARKERS = [
  "bbva",
  "bradesco",
  "bnp paribas",
  "citibank",
  "industrial and commercial",
  "mufg",
  "royal bank",
  "santander",
];

const PROVINCIAL_MARKERS = [
  "provincia",
  "municipal",
  "ciudad de buenos aires",
  "corrientes",
  "formosa",
  "san juan",
  "santa cruz",
  "santiago del estero",
  "chubut",
  "tucuman",
  "tucumán",
  "tierra del fuego",
  "neuquen",
  "neuquén",
  "rioja",
  "la pampa",
  "entre rios",
  "entre ríos",
  "santa fe",
  "chaco",
];

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function classifyEntidad(denominacion: string): EntidadCategoria {
  const name = normalize(denominacion);

  if (name.includes("nacion argentina")) return "Público nacional";
  if (name.includes("credicoop")) return "Cooperativo";
  if (FOREIGN_MARKERS.some((marker) => name.includes(marker))) {
    return "Extranjero";
  }
  if (PROVINCIAL_MARKERS.some((marker) => name.includes(marker))) {
    return "Público provincial / municipal";
  }

  return "Privado nacional";
}

export function withCategoria(entidades: Entidad[]): EntidadClasificada[] {
  return entidades
    .map((entidad) => ({
      ...entidad,
      denominacion: entidad.denominacion.trim(),
      categoria: classifyEntidad(entidad.denominacion),
    }))
    .sort((a, b) => a.denominacion.localeCompare(b.denominacion, "es"));
}

export const CATEGORY_COLORS: Record<EntidadCategoria, string> = {
  "Público nacional": "#74ACDF",
  "Público provincial / municipal": "#3D9B74",
  "Privado nacional": "#D4A017",
  Extranjero: "#8B7CF6",
  Cooperativo: "#E07A3D",
};
