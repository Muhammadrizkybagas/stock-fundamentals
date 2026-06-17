import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { clearHistory, getHistory, type HistoryItem } from "@/lib/history";
import { formatIDR } from "@/lib/mockStocks";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { History, Trash2, ArrowRight, Info } from "lucide-react";

export const Route = createFileRoute("/riwayat")({
  head: () => ({
    meta: [
      { title: "Riwayat Analisa — SahamAl" },
      { name: "description", content: "Riwayat saham yang pernah Anda analisa di SahamAl — tersimpan lokal di perangkat." },
    ],
  }),
  component: RiwayatPage,
});

function RiwayatPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  useEffect(() => { setItems(getHistory()); }, []);
  const onClear = () => {
    clearHistory();
    setItems([]);
  };
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-black flex items-center gap-3">
            <History className="h-7 w-7 text-cyan-glow" /> Riwayat Analisa
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">Saham yang pernah Anda buka di SahamAl.</p>
        </div>
        {items.length > 0 && (
          <button
            onClick={onClear}
            className="inline-flex items-center gap-2 rounded-md border border-bear/40 bg-bear/10 text-bear px-3 py-2 text-sm hover:bg-bear/20"
          >
            <Trash2 className="h-4 w-4" /> Hapus semua riwayat
          </button>
        )}
      </div>

      <div className="glass-card p-3 flex items-start gap-2 text-xs text-muted-foreground">
        <Info className="h-4 w-4 mt-0.5 text-cyan-glow shrink-0" />
        Riwayat disimpan di perangkat kamu dan akan hilang jika cache browser dihapus.
      </div>

      {items.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-muted-foreground">Belum ada riwayat. Mulai analisa saham pertama Anda.</p>
          <Link to="/analisa" className="mt-4 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            Mulai Analisa <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase tracking-wider text-muted-foreground bg-secondary/30">
                <tr>
                  <th className="text-left px-4 py-3">Kode</th>
                  <th className="text-left px-4 py-3 hidden sm:table-cell">Nama</th>
                  <th className="text-right px-4 py-3">Harga</th>
                  <th className="text-right px-4 py-3">Sentimen</th>
                  <th className="text-left px-4 py-3 hidden md:table-cell">Dana Asing</th>
                  <th className="text-left px-4 py-3 hidden lg:table-cell">Terakhir</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => {
                  const sTone = it.sentimentScore > 15 ? "text-bull" : it.sentimentScore < -15 ? "text-bear" : "text-warn";
                  return (
                    <tr key={it.symbol} className="border-t border-border/40 hover:bg-secondary/30">
                      <td className="px-4 py-3 font-bold">{it.symbol}</td>
                      <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell truncate max-w-xs">{it.name}</td>
                      <td className="px-4 py-3 text-right">{formatIDR(it.lastPrice)}</td>
                      <td className={`px-4 py-3 text-right font-semibold ${sTone}`}>{it.sentimentScore > 0 ? "+" : ""}{it.sentimentScore}</td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{it.flowStatus}</td>
                      <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell text-xs">
                        {new Date(it.analyzedAt).toLocaleString("id-ID")}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to="/analisa/$symbol"
                          params={{ symbol: it.symbol }}
                          className="inline-flex items-center gap-1 text-xs text-cyan-glow hover:underline"
                        >
                          Lihat Lagi <ArrowRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <DisclaimerBanner />
    </div>
  );
}
