"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Tiny IndexedDB blob store so locally replaced videos/photos survive reloads.
 * Everything degrades gracefully: if IndexedDB is unavailable the file still
 * plays for the current session via an object URL.
 */

const DB_NAME = "thevoice-media";
const STORE = "blobs";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>) {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const req = run(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const getBlob = (key: string) => tx<Blob | undefined>("readonly", (s) => s.get(key));
export const putBlob = (key: string, blob: Blob) => tx("readwrite", (s) => s.put(blob, key));
export const deleteBlob = (key: string) => tx("readwrite", (s) => s.delete(key));

/** Resolves a media slot to a playable URL: local override → configured src → none. */
export function useStoredMedia(key: string, fallbackSrc?: string) {
  const [localUrl, setLocalUrl] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);

  const swap = useCallback((next: string | null) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = next;
    setLocalUrl(next);
  }, []);

  useEffect(() => {
    let cancelled = false;
    getBlob(key)
      .then((blob) => {
        if (!cancelled && blob) swap(URL.createObjectURL(blob));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [key, swap]);

  useEffect(() => () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
  }, []);

  const replace = useCallback(
    (file: File) => {
      swap(URL.createObjectURL(file));
      putBlob(key, file).catch(() => {});
    },
    [key, swap],
  );

  const clear = useCallback(() => {
    swap(null);
    deleteBlob(key).catch(() => {});
  }, [key, swap]);

  return {
    url: localUrl ?? fallbackSrc ?? null,
    isLocal: localUrl !== null,
    replace,
    clear,
  };
}
