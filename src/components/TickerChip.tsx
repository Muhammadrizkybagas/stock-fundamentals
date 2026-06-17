import { Link } from "@tanstack/react-router";

export function TickerChip({ symbol }: { symbol: string }) {
  return (
    <Link
      to="/analisa/$symbol"
      params={{ symbol }}
      className="px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide border border-border bg-secondary/40 hover:bg-secondary hover:border-primary/60 hover:text-cyan-glow transition"
    >
      {symbol}
    </Link>
  );
}
