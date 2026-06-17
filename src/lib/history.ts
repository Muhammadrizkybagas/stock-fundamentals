const KEY = "sahamal_history_v1";

export interface HistoryItem {
  symbol: string;
  name: string;
  lastPrice: number;
  sentimentScore: number;
  flowStatus: string;
  analyzedAt: string;
}

export function getHistory(): HistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function pushHistory(item: HistoryItem) {
  if (typeof window === "undefined") return;
  const prev = getHistory().filter((x) => x.symbol !== item.symbol);
  const next = [item, ...prev].slice(0, 30);
  localStorage.setItem(KEY, JSON.stringify(next));
}

export function clearHistory() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
}
