"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DeudoresHistoryItem, DeudoresLookup } from "@/lib/deudores/types";

type DeudoresState = {
  identificacion: string;
  current: DeudoresLookup | null;
  currentError?: string;
  isLookingUp: boolean;
  history: DeudoresHistoryItem[];
  setIdentificacion: (value: string) => void;
  setCurrent: (current: DeudoresLookup | null, error?: string) => void;
  setLookingUp: (value: boolean) => void;
  pushHistory: (item: DeudoresHistoryItem) => void;
  clearHistory: () => void;
};

export const useDeudoresStore = create<DeudoresState>()(
  persist(
    (set) => ({
      identificacion: "",
      current: null,
      isLookingUp: false,
      history: [],
      setIdentificacion: (value) =>
        set({ identificacion: value.replace(/\D/g, "").slice(0, 11) }),
      setCurrent: (current, error) =>
        set({ current, currentError: error }),
      setLookingUp: (value) => set({ isLookingUp: value }),
      pushHistory: (item) =>
        set((state) => ({
          history: item.error
            ? [item, ...state.history].slice(0, 30)
            : [
                item,
                ...state.history.filter(
                  (entry) => entry.identificacion !== item.identificacion,
                ),
              ].slice(0, 30),
        })),
      clearHistory: () => set({ history: [] }),
    }),
    {
      name: "bcra-deudores-store",
      partialize: (state) => ({
        history: state.history,
        identificacion: state.identificacion,
      }),
    },
  ),
);
