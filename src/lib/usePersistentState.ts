"use client";

import { useEffect, useRef, useState } from "react";

/**
 * useState backed by localStorage. Renders `initial` on the server and first
 * client paint (no hydration mismatch), then adopts the stored value.
 */
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from storage after hydration
      if (raw !== null) setValue(JSON.parse(raw) as T);
    } catch {}
    loaded.current = true;
  }, [key]);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);

  return [value, setValue] as const;
}
