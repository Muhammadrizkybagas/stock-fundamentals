import { useEffect, useRef, useState, useCallback } from "react";
import { fetchSheetStocks, type SheetStockRow } from "@/lib/sheetStocks";

export interface UseSheetStocksState {
  data: SheetStockRow[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refresh: () => void;
}

export function useSheetStocks(intervalMs = 15000): UseSheetStocksState {
  const [data, setData] = useState<SheetStockRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const ctrlRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    ctrlRef.current?.abort();
    const ctrl = new AbortController();
    ctrlRef.current = ctrl;
    try {
      const rows = await fetchSheetStocks(ctrl.signal);
      if (ctrl.signal.aborted) return;
      setData(rows);
      setError(null);
      setLastUpdated(new Date());
    } catch (e) {
      if ((e as { name?: string })?.name === "AbortError") return;
      setError("Data saham belum bisa dimuat. Coba refresh beberapa saat lagi.");
    } finally {
      if (!ctrl.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = window.setInterval(load, intervalMs);
    return () => {
      window.clearInterval(id);
      ctrlRef.current?.abort();
    };
  }, [load, intervalMs]);

  return { data, loading, error, lastUpdated, refresh: load };
}
