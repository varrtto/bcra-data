"use client";

import { create } from "zustand";
import { addDays, toIsoDate } from "@/lib/bcra";

const today = toIsoDate();

type CambiariasState = {
  fecha: string;
  moneda: string;
  fechaDesde: string;
  fechaHasta: string;
  setFecha: (value: string) => void;
  setMoneda: (value: string) => void;
  setFechaDesde: (value: string) => void;
  setFechaHasta: (value: string) => void;
};

export const useCambiariasStore = create<CambiariasState>((set) => ({
  fecha: "",
  moneda: "USD",
  fechaDesde: addDays(today, -90),
  fechaHasta: today,
  setFecha: (value) => set({ fecha: value }),
  setMoneda: (value) => set({ moneda: value.toUpperCase() }),
  setFechaDesde: (value) => set({ fechaDesde: value }),
  setFechaHasta: (value) => set({ fechaHasta: value }),
}));
