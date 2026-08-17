"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ChequeDenunciado, LookupRecord } from "@/lib/types";

type ChequesState = {
  selectedCodigoEntidad: number | null;
  chequeNumber: string;
  entidadSearch: string;
  currentResult: ChequeDenunciado | null;
  currentError?: string;
  isLookingUp: boolean;
  lookups: LookupRecord[];
  setEntidadSearch: (value: string) => void;
  setChequeNumber: (value: string) => void;
  setSelectedCodigoEntidad: (value: number) => void;
  setCurrent: (result: ChequeDenunciado | null, error?: string) => void;
  setLookingUp: (value: boolean) => void;
  pushLookup: (record: LookupRecord) => void;
  clearHistory: () => void;
  clearCurrent: () => void;
};

export const useChequesStore = create<ChequesState>()(
  persist(
    (set) => ({
      selectedCodigoEntidad: 11,
      chequeNumber: "",
      entidadSearch: "",
      currentResult: null,
      isLookingUp: false,
      lookups: [],
      setEntidadSearch: (value) => set({ entidadSearch: value }),
      setChequeNumber: (value) =>
        set({ chequeNumber: value.replace(/\D/g, "") }),
      setSelectedCodigoEntidad: (value) =>
        set({ selectedCodigoEntidad: value }),
      setCurrent: (result, error) =>
        set({ currentResult: result, currentError: error }),
      setLookingUp: (value) => set({ isLookingUp: value }),
      pushLookup: (record) =>
        set((state) => ({
          lookups: [
            record,
            ...state.lookups.filter(
              (item) =>
                !(
                  item.codigoEntidad === record.codigoEntidad &&
                  item.numeroCheque === record.numeroCheque
                ),
            ),
          ].slice(0, 50),
        })),
      clearHistory: () => set({ lookups: [] }),
      clearCurrent: () =>
        set({ currentResult: null, currentError: undefined }),
    }),
    {
      name: "bcra-cheques-store",
      partialize: (state) => ({
        lookups: state.lookups,
        selectedCodigoEntidad: state.selectedCodigoEntidad,
      }),
    },
  ),
);
