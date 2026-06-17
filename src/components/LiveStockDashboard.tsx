import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useSheetStocks } from "@/hooks/useSheetStocks";
import { RefreshCw, Search, AlertTriangle, Radio, TrendingUp, TrendingDown } from "lucide-react";

function fmtPrice(n: number | null) {
  if (n == null) return "—";
  return n.toLocaleString("id-ID");
}

function ratingTone(r: number | null) {
  if (r == null) return "text-muted-foreground";
  if (r >= 4) return "text-bull";
  if (r >= 3) return "text-cyan-glow";
  if (r >= 2) return "text-yellow-400";
  return "text-bear";
}

function jenisColor(j: string) {
  const k = j.toLowerCase();
  if (k.includes("value")) return "bg-bull/15 text-bull border-bull/30";
  if (k.includes("core")) return "bg-primary/15 text-primary border-primary/30";
  if (k.includes("hype")) return "bg-yellow-500/15 text-yellow-300 border-yellow-500/30";
  if (k.includes("bad")) return "bg-bear/15 text-bear border-bear/30";
  return "bg-secondary text-muted-foreground border-border";
}

export function LiveStockDashboard() {
  const { data, loading, error, lastUpdated, refresh } = useSheetStocks(15000);
  const [query, setQuery] = useState("");
  const [sektor, setSektor] = useState<string>("all");

  const sektorList = useMemo(() => {
    const s = new Set<string>();
    data.forEach((d) => d.sektor && s.add(d.sektor));
    return ["all", ...Array.from(s).sort()];
  }, [data]);

  const filtered = useMemo(() => {
    const q = query.trim().toUpperCase();
    return data.filter((d) => {
      if (sektor !== "all" && d.sektor !== sektor) return false;
      if (!q) return true;
      return d.saham.includes(q) || d.sektor.toUpperCase().includes(q) || d.subSektor.toUpperCase().includes(q);
    });
  }, [data, query, sektor]);

  const stats = useMemo(() => {
    const total = data.length;
    const valueCount = data.filter((d) => d.jenisSaham.toLowerCase().includes("value")).length;
    const ratings = data.map((d) => d.overallRating).filter((r): r is number => r != null);
    const avgRating = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    return { total, valueCount, avgRating };
  }, [data]);

  return (
    <section className="space-y-5">
      {/* Header & badge */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-bull/40 bg-bull/10 px-3 py-1 text-xs font-medium text-bull">
              <Radio className="h-3 w-3 animate-pulse" />
              Near Realtime · Google Sheets Source
            </span>
            {lastUpdated && !error && (
              <span className="text-xs text-muted-foreground">
                Update terakhir: {lastUpdated.toLocaleTimeString("id-ID")}
              </span>
            )}
          </div>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold">Dashboard Saham Live</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Data rating, harga wajar & MOS otomatis di-refresh tiap 15 detik.
          </p>
        </div>
        <button
          onClick={refresh}
          className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-secondary/40 px-4 py-2 text-sm font-medium hover:bg-secondary"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      {!error && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Total Saham" value={stats.total.toLocaleString("id-ID")} />
          <StatCard label="Value Stock" value={stats.valueCount.toString()} tone="bull" />
          <StatCard label="Rating Rata-rata" value={stats.avgRating.toFixed(2)} />
          <StatCard label="Sumber" value="Google Sheets" />
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="glass-card p-6 border-bear/40 bg-bear/5 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-bear shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-semibold text-bear">Gagal memuat data</div>
            <p className="text-sm text-muted-foreground mt-1">{error}</p>
            <button
              onClick={refresh}
              className="mt-3 inline-flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
            >
              <RefreshCw className="h-3 w-3" /> Coba lagi
            </button>
          </div>
        </div>
      )}

      {/* Filter */}
      {!error && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kode / sektor..."
              className="w-full rounded-md border border-border bg-secondary/30 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <select
            value={sektor}
            onChange={(e) => setSektor(e.target.value)}
            className="rounded-md border border-border bg-secondary/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            {sektorList.map((s) => (
              <option key={s} value={s}>{s === "all" ? "Semua Sektor" : s}</option>
            ))}
          </select>
        </div>
      )}

      {/* Table */}
      {!error && (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-3 py-3 text-left">Saham</th>
                  <th className="px-3 py-3 text-left">Sektor</th>
                  <th className="px-3 py-3 text-right">Harga</th>
                  <th className="px-3 py-3 text-right">Wajar</th>
                  <th className="px-3 py-3 text-right">MOS</th>
                  <th className="px-3 py-3 text-right">Best Buy</th>
                  <th className="px-3 py-3 text-left">Jenis</th>
                  <th className="px-3 py-3 text-right">Rating</th>
                  <th className="px-3 py-3" />
                </tr>
              </thead>
              <tbody>
                {loading && data.length === 0 && (
                  Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i} className="border-t border-border/50">
                      <td colSpan={9} className="px-3 py-3">
                        <div className="h-4 w-full animate-pulse rounded bg-secondary/40" />
                      </td>
                    </tr>
                  ))
                )}
                {filtered.slice(0, 100).map((d) => {
                  const mosNum = d.hargaSekarang && d.hargaWajar
                    ? ((d.hargaWajar - d.hargaSekarang) / d.hargaWajar) * 100
                    : null;
                  return (
                    <tr key={d.saham + d.no} className="border-t border-border/40 hover:bg-secondary/20 transition">
                      <td className="px-3 py-2.5 font-bold">{d.saham}</td>
                      <td className="px-3 py-2.5 text-muted-foreground capitalize">
                        {d.sektor}
                        {d.subSektor && <span className="text-xs"> · {d.subSektor}</span>}
                      </td>
                      <td className="px-3 py-2.5 text-right font-medium">{fmtPrice(d.hargaSekarang)}</td>
                      <td className="px-3 py-2.5 text-right text-muted-foreground">{fmtPrice(d.hargaWajar)}</td>
                      <td className={`px-3 py-2.5 text-right font-medium ${mosNum == null ? "text-muted-foreground" : mosNum > 0 ? "text-bull" : "text-bear"}`}>
                        {mosNum == null ? d.mos || "—" : (
                          <span className="inline-flex items-center gap-1 justify-end">
                            {mosNum > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                            {mosNum.toFixed(1)}%
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right text-muted-foreground">{fmtPrice(d.bestBuy)}</td>
                      <td className="px-3 py-2.5">
                        {d.jenisSaham && (
                          <span className={`inline-flex rounded-md border px-2 py-0.5 text-xs ${jenisColor(d.jenisSaham)}`}>
                            {d.jenisSaham.trim()}
                          </span>
                        )}
                      </td>
                      <td className={`px-3 py-2.5 text-right font-bold ${ratingTone(d.overallRating)}`}>
                        {d.overallRating?.toFixed(2) ?? "—"}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <Link
                          to="/analisa/$symbol"
                          params={{ symbol: d.saham }}
                          className="text-xs text-cyan-glow hover:underline"
                        >
                          Analisa →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {!loading && filtered.length === 0 && (
                  <tr><td colSpan={9} className="px-3 py-8 text-center text-muted-foreground text-sm">Tidak ada saham yang cocok.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {filtered.length > 100 && (
            <div className="border-t border-border/40 px-3 py-2 text-center text-xs text-muted-foreground">
              Menampilkan 100 dari {filtered.length} saham. Gunakan pencarian untuk mempersempit.
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function StatCard({ label, value, tone }: { label: string; value: string; tone?: "bull" | "bear" }) {
  const c = tone === "bull" ? "text-bull" : tone === "bear" ? "text-bear" : "text-foreground";
  return (
    <div className="glass-card p-4">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-1 text-xl font-bold ${c}`}>{value}</div>
    </div>
  );
}
