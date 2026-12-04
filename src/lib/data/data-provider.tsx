"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { clearDataCache, loadData } from "@/lib/data/parse";
import type { Meta, Transaction } from "@/types";

interface DataContextValue {
  rows: Transaction[];
  meta: Meta | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [rows, setRows] = useState<Transaction[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    loadData()
      .then((data) => {
        if (cancelled) return;
        setRows(data.rows);
        setMeta(data.meta);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        const message =
          cause instanceof Error ? cause.message : "Dataset tidak dapat dimuat.";
        setError(message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    clearDataCache();
    setAttempt((value) => value + 1);
  }, []);

  const value = useMemo<DataContextValue>(
    () => ({ rows, meta, loading, error, reload }),
    [rows, meta, loading, error, reload],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData harus dipakai di dalam DataProvider");
  return context;
}
