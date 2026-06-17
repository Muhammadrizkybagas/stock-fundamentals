import { createFileRoute, Link } from "@tanstack/react-router";
import { SearchBar } from "@/components/SearchBar";
import { TickerChip } from "@/components/TickerChip";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { POPULAR_TICKERS } from "@/lib/mockStocks";
import { Activity, TrendingUp, Globe2, Sparkles, BookOpen, ArrowRight, LineChart, BarChart3 } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SahamAl — Analisa Saham Realtime untuk Edukasi" },
      { name: "description", content: "Pantau harga, sentimen pasar, dana asing, dan indikator penting saham Indonesia dalam satu dashboard yang mudah dipahami." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-16 pb-20 lg:pt-24 lg:pb-28">
          <div className="grid lg:grid-cols-[1.2fr_1fr] gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/40 px-3 py-1 text-xs text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-bull animate-pulse" />
                Mode demo · Data simulasi realistis
              </div>
              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05]">
                Analisa Saham <span className="text-gradient">Realtime</span><br />
                untuk Edukasi Investasi
              </h1>
              <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-xl">
                Pantau harga, sentimen pasar, dana asing, dan indikator penting dalam satu dashboard yang mudah dipahami pemula.
              </p>

              <div className="mt-8 max-w-xl">
                <SearchBar />
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-xs text-muted-foreground mr-1">Populer:</span>
                {POPULAR_TICKERS.map((t) => <TickerChip key={t} symbol={t} />)}
              </div>
            </div>

            {/* Visual */}
            <div className="relative">
              <div className="glass-card p-6 shadow-[var(--shadow-glow)]">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">IDX Composite</div>
                    <div className="text-3xl font-bold">7,432.18</div>
                  </div>
                  <div className="text-right">
                    <div className="inline-flex items-center gap-1 text-bull text-sm font-semibold">
                      <TrendingUp className="h-4 w-4" /> +0.84%
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">+62.30 hari ini</div>
                  </div>
                </div>
                <MiniSparkline />
                <div className="grid grid-cols-3 gap-3 mt-4">
                  {[
                    { l: "Sentimen", v: "+42", c: "text-bull" },
                    { l: "Foreign", v: "+Rp 412 M", c: "text-bull" },
                    { l: "Volume", v: "18.2 M", c: "text-foreground" },
                  ].map((s) => (
                    <div key={s.l} className="rounded-lg bg-secondary/40 p-3 border border-border/50">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.l}</div>
                      <div className={`text-sm font-bold mt-1 ${s.c}`}>{s.v}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="absolute -top-6 -right-4 hidden lg:flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/30 to-chart-5/30 backdrop-blur-md border border-border rotate-12">
                <LineChart className="h-9 w-9 text-cyan-glow" />
              </div>
              <div className="absolute -bottom-6 -left-4 hidden lg:flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-bull/30 to-primary/20 backdrop-blur-md border border-border -rotate-6">
                <BarChart3 className="h-7 w-7 text-bull" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold">Fokus pada hal yang penting</h2>
          <p className="text-muted-foreground mt-2">Tiga pilar analisa yang membantu pemula memahami pergerakan saham.</p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <FeatureCard
            icon={<Sparkles className="h-5 w-5" />}
            title="Sentimen Pasar"
            desc="Membaca sentimen berita dan opini pasar terhadap saham dengan skor edukatif yang mudah dipahami."
          />
          <FeatureCard
            icon={<Globe2 className="h-5 w-5" />}
            title="Dana Asing"
            desc="Melihat arus beli/jual asing secara ringkas — apakah sedang akumulasi atau distribusi."
          />
          <FeatureCard
            icon={<Activity className="h-5 w-5" />}
            title="Analisa Terpadu"
            desc="Menggabungkan teknikal, fundamental, risiko, dan edukasi dalam satu kesimpulan yang netral."
          />
        </div>
      </section>

      {/* CTA Edukasi */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="glass-card p-8 lg:p-10 flex flex-col lg:flex-row items-start lg:items-center gap-6">
          <div className="grid h-14 w-14 place-items-center rounded-xl bg-gradient-to-br from-primary to-chart-5 shrink-0">
            <BookOpen className="h-7 w-7 text-primary-foreground" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold">Belum paham cara baca data saham?</h3>
            <p className="text-muted-foreground mt-1">Mulai dari modul edukasi singkat — dari membaca harga sampai memahami sentimen dan dana asing.</p>
          </div>
          <Link
            to="/edukasi"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Mulai Belajar <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-6">
          <DisclaimerBanner />
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="glass-card p-6 hover:border-primary/40 transition group">
      <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-primary/30 to-chart-5/30 text-cyan-glow group-hover:scale-110 transition">
        {icon}
      </div>
      <h3 className="mt-4 font-bold text-lg">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}

function MiniSparkline() {
  const points = [20, 28, 24, 32, 30, 38, 35, 44, 42, 50, 48, 55, 60, 58, 64];
  const max = Math.max(...points), min = Math.min(...points);
  const w = 100, h = 40;
  const path = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - ((p - min) / (max - min)) * h;
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-16 mt-4" preserveAspectRatio="none">
      <defs>
        <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.85 0.17 210)" stopOpacity="0.4" />
          <stop offset="100%" stopColor="oklch(0.85 0.17 210)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${path} L${w},${h} L0,${h} Z`} fill="url(#g1)" />
      <path d={path} fill="none" stroke="oklch(0.85 0.17 210)" strokeWidth="1.5" />
    </svg>
  );
}
