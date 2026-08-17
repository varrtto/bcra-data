"use client";

import { create } from "zustand";
import type { ProductoSlug } from "@/lib/transparencia/types";

type TransparenciaState = {
  producto: ProductoSlug;
  codigoEntidad: number | null;
  setProducto: (value: ProductoSlug) => void;
  setCodigoEntidad: (value: number | null) => void;
};

export const useTransparenciaStore = create<TransparenciaState>((set) => ({
  producto: "plazos-fijos",
  codigoEntidad: null,
  setProducto: (value) => set({ producto: value }),
  setCodigoEntidad: (value) => set({ codigoEntidad: value }),
}));
