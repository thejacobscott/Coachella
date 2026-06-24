"use client";

import { useEffect, useState } from "react";

/** True once the client has mounted (zustand persist has rehydrated).
 *  Use to avoid SSR/CSR hydration mismatches when reading persisted state. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
