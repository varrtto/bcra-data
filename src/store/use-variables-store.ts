"use client";

import { create } from "zustand";
import { addDays, toIsoDate } from "@/lib/bcra";

const today = toIsoDate();

type VariablesState = {
  search: string;
  categoria: string;
  periodicidad: string;
  selectedId: number;
  fechaDesde: string;
  fechaHasta: string;
  setSearch: (value: string) => void;
  setCategoria: (value: string) => void;
  setPeriodicidad: (value: string) => void;
  setSelectedId: (value: number) => void;
  setFechaDesde: (value: string) => void;
  setFechaHasta: (value: string) => void;
};

export const useVariablesStore = create<VariablesState>((set) => ({
  search: "",
  categoria: "",
  periodicidad: "",
  selectedId: 1,
  fechaDesde: addDays(today, -365),
  fechaHasta: today,
  setSearch: (value) => set({ search: value }),
  setCategoria: (value) => set({ categoria: value }),
  setPeriodicidad: (value) => set({ periodicidad: value }),
  setSelectedId: (value) => set({ selectedId: value }),
  setFechaDesde: (value) => set({ fechaDesde: value }),
  setFechaHasta: (value) => set({ fechaHasta: value }),
}));
