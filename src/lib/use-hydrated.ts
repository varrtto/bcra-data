"use client";

import { useEffect, useState } from "react";

/** True after client mount, so persisted Zustand state does not mismatch SSR. */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  return hydrated;
}
