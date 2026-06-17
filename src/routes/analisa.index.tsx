import { createFileRoute } from "@tanstack/react-router";
import { SearchBar } from "@/components/SearchBar";
import { TickerChip } from "@/components/TickerChip";
import { LiveStockDashboard } from "@/components/LiveStockDashboard";
import { POPULAR_TICKERS } from "@/lib/mockStocks";

export const Route = createFileRoute("/analisa/")({
  head: () => ({
    meta: [
      { title: "Analisa Saham — SahamAl" },
      { name: "description", content: "Dashboard saham Indonesia near-realtime: rating, harga wajar, MOS, dan analisa edukatif." },
    ],
  }),
  component: AnalisaIndex,
});

function AnalisaIndex() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 lg:py-14 space-y-10">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-3xl sm:text-4xl font-black">Mulai Analisa Saham</h1>
        <p className="text-muted-foreground mt-3">
          Masukkan kode saham IDX atau pilih dari dashboard live di bawah.
        </p>
        <div className="mt-6">
          <SearchBar />
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {POPULAR_TICKERS.map((t) => <TickerChip key={t} symbol={t} />)}
        </div>
      </div>

      <LiveStockDashboard />
    </div>
  );
}
