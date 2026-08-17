export const SITUACION_LABELS: Record<number, string> = {
  1: "1 · Normal",
  2: "2 · Riesgo bajo",
  3: "3 · Riesgo medio",
  4: "4 · Riesgo alto",
  5: "5 · Irrecuperable",
};

export const SITUACION_DETAIL: Record<number, string> = {
  1: "Situación normal (cartera comercial o consumo/vivienda).",
  2: "Seguimiento especial / riesgo bajo.",
  3: "Con problemas / riesgo medio.",
  4: "Alto riesgo de insolvencia / riesgo alto.",
  5: "Irrecuperable.",
};

export const SITUACION_COLORS: Record<number, string> = {
  1: "#3D9B74",
  2: "#D4A017",
  3: "#E07A3D",
  4: "#EF6B6B",
  5: "#9F1239",
};

export function situacionLabel(value: number) {
  return SITUACION_LABELS[value] ?? `Situación ${value}`;
}

export function situacionColor(value: number) {
  return SITUACION_COLORS[value] ?? "#8EA0B8";
}

export function worstSituacion(values: number[]) {
  return values.reduce((worst, value) => Math.max(worst, value), 0);
}
