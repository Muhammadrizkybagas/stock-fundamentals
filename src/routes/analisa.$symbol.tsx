import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ComposedChart, Line, ReferenceLine,
  ResponsiveContainer, Tooltip, XAxis, YAxis, Cell,
} from "recharts";
import {
  ArrowDown, ArrowUp, BookOpen, Clock, Minus, RefreshCw, TrendingDown, TrendingUp, Activity,
  Globe2, Sparkles, AlertTriangle, BarChart3, Building2, Target, ShieldCheck, Gauge,
  CheckCircle2, XCircle, CircleDot, Radio,
} from "lucide-react";
import { useSheetStocks } from "@/hooks/useSheetStocks";
import { buildAnalysis, formatIDR, formatShort, type StockAnalysis } from "@/lib/analysis";
import { pushHistory } from "@/lib/history";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/analisa/$symbol")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.symbol.toUpperCase()} — Analisa Saham · SahamAl` },
      { name: "description", content: `Analisa saham ${params.symbol.toUpperCase()} berbasis data Google Sheets: harga, sentimen, dana asing, strategi & manajemen risiko.` },
    ],
  }),
  component: AnalisaPage,
});

function AnalisaPage() {
  const { symbol } = Route.useParams();
  const sym = symbol.toUpperCase();
  const { data: rows, loading, error, lastUpdated, refresh } = useSheetStocks(20000);

  const row = useMemo(() => rows.find((r) => r.saham === sym), [rows, sym]);
  const analysis = useMemo(() => (row ? buildAnalysis(row) : null), [row]);

  useEffect(() => {
    if (analysis) {
      pushHistory({
        symbol: analysis.symbol,
        name: analysis.source.sektor || analysis.symbol,
        lastPrice: analysis.price.last,
        sentimentScore: analysis.sentiment.score,
        flowStatus: analysis.flow.status,
        analyzedAt: new Date().toISOString(),
      });
    }
  }, [analysis?.symbol]);

  if (error && rows.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-bear" />
        <h1 className="mt-4 text-xl font-bold">Data saham belum bisa dimuat</h1>
        <p className="mt-2 text-sm text-muted-foreground">Coba refresh beberapa saat lagi.</p>
        <button onClick={refresh} className="mt-4 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          <RefreshCw className="h-4 w-4" /> Coba lagi
        </button>
      </div>
    );
  }

  if (loading && !row) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-4">
        <Skeleton className="h-32 w-full" />
        <div className="grid lg:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}
        </div>
      </div>
    );
  }

  if (!row || !analysis) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold">Saham <span className="text-cyan-glow">{sym}</span> tidak ditemukan di data</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Hanya saham yang ada di Google Sheets sumber yang bisa dianalisa.
        </p>
        <Link to="/analisa" className="mt-4 inline-flex items-center gap-2 text-cyan-glow hover:underline">
          ← Kembali ke daftar saham
        </Link>
      </div>
    );
  }

  const isUp = analysis.price.changePct >= 0;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-5">
      <HeaderCard analysis={analysis} isUp={isUp} lastUpdated={lastUpdated} onRefresh={refresh} loading={loading} />

      <ConditionCard analysis={analysis} />

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2"><PriceChartCard analysis={analysis} /></div>
        <SentimentCard analysis={analysis} />
      </div>

      <ForeignFlowCard analysis={analysis} />

      <div className="grid lg:grid-cols-2 gap-5">
        <StrategyCard analysis={analysis} />
        <RiskCard analysis={analysis} />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <TechnicalCard analysis={analysis} />
        <FundamentalCard analysis={analysis} />
      </div>

      <DisclaimerBanner />

      <div className="text-center pt-2">
        <Link to="/edukasi" className="inline-flex items-center gap-2 text-sm text-cyan-glow hover:underline">
          <BookOpen className="h-4 w-4" /> Belum paham istilah di atas? Buka modul edukasi
        </Link>
      </div>
    </div>
  );
}

/* ============================== HEADER ============================== */
function HeaderCard({ analysis, isUp, lastUpdated, onRefresh, loading }:
  { analysis: StockAnalysis; isUp: boolean; lastUpdated: Date | null; onRefresh: () => void; loading: boolean }) {
  const { symbol, source, price } = analysis;
  return (
    <div className="glass-card p-5 sm:p-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 sm:flex sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="grid h-14 w-14 sm:h-16 sm:w-16 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-chart-5 text-primary-foreground font-black text-xl">
            {symbol.slice(0, 2)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{symbol}</h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-bull/40 bg-bull/10 px-2.5 py-0.5 text-[10px] font-medium text-bull">
                <Radio className="h-3 w-3 animate-pulse" /> Live · Google Sheets
              </span>
              {source.jenisSaham && (
                <span className="text-[10px] uppercase tracking-wider text-cyan-glow border border-cyan-glow/40 rounded-full px-2 py-0.5">
                  {source.jenisSaham}
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground capitalize">{source.sektor}{source.subSektor && ` · ${source.subSektor}`}</p>
            {source.overallRating != null && (
              <p className="text-xs text-muted-foreground mt-0.5">
                Overall Rating: <span className="text-foreground font-semibold">{source.overallRating.toFixed(2)} / 5</span>
              </p>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl sm:text-3xl font-black">{formatIDR(price.last)}</div>
          <div className={`mt-1 inline-flex items-center gap-1 text-sm font-semibold ${isUp ? "text-bull" : "text-bear"}`}>
            {isUp ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
            {isUp ? "+" : ""}{price.changePct}% ({isUp ? "+" : ""}{price.changeAbs.toLocaleString("id-ID")})
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between flex-wrap gap-3 text-xs text-muted-foreground">
        <div className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          {lastUpdated ? `Update terakhir: ${lastUpdated.toLocaleTimeString("id-ID")}` : "Memuat data..."}
        </div>
        <button
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/40 hover:bg-secondary px-3 py-1.5 text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>
    </div>
  );
}

/* ============================== KONDISI HARGA ============================== */
function ConditionCard({ analysis }: { analysis: StockAnalysis }) {
  const { condition, price } = analysis;
  const Icon = condition.tone === "bull" ? TrendingUp : condition.tone === "bear" ? TrendingDown : Minus;
  const toneCls =
    condition.tone === "bull" ? "from-bull/20 to-bull/5 border-bull/30 text-bull"
    : condition.tone === "bear" ? "from-bear/20 to-bear/5 border-bear/30 text-bear"
    : "from-warn/20 to-warn/5 border-warn/30 text-warn";

  return (
    <div className={`glass-card p-5 bg-gradient-to-br ${toneCls}`}>
      <div className="flex items-start gap-4">
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-background/50 border border-border/40">
          <Icon className="h-6 w-6" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] uppercase tracking-wider opacity-80">Kondisi Harga Saat Ini</div>
          <h2 className="text-lg sm:text-xl font-bold mt-0.5 text-foreground">{condition.label}</h2>
          <ul className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-foreground/90">
            {condition.bullets.map((b, i) => (
              <li key={i} className="flex gap-2"><CircleDot className="h-3.5 w-3.5 mt-1 shrink-0 opacity-70" />{b}</li>
            ))}
          </ul>
        </div>
        <div className="hidden sm:block text-right shrink-0">
          {price.mosPct != null && (
            <>
              <div className="text-[10px] uppercase tracking-wider opacity-80">Margin of Safety</div>
              <div className={`text-2xl font-black ${price.mosPct > 0 ? "text-bull" : "text-bear"}`}>
                {price.mosPct > 0 ? "+" : ""}{price.mosPct.toFixed(1)}%
              </div>
              <div className="text-[11px] text-muted-foreground">vs harga wajar {formatIDR(price.fair)}</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================== CHART HARGA ============================== */
function PriceChartCard({ analysis }: { analysis: StockAnalysis }) {
  const { candles, price, technical } = analysis;
  // Hitung MA20 line untuk overlay
  const chartData = candles.map((c, i) => {
    const slice = candles.slice(Math.max(0, i - 19), i + 1);
    const ma = slice.reduce((a, b) => a + b.close, 0) / slice.length;
    return { ...c, ma: Math.round(ma) };
  });
  return (
    <div className="glass-card p-5">
      <div className="flex items-start justify-between gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary/30 to-chart-5/30 text-cyan-glow">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-bold">Grafik Harga · 60 Hari</h2>
            <p className="text-[11px] text-muted-foreground">Garis MA20 (cyan) · Garis harga wajar & best buy</p>
          </div>
        </div>
        <div className="flex gap-4 text-[11px]">
          <Legend color="oklch(0.85 0.17 210)" label="Harga close" />
          <Legend color="oklch(0.82 0.16 85)" label="MA20" dashed />
          {price.fair && <Legend color="oklch(0.75 0.18 150)" label="Harga wajar" dashed />}
        </div>
      </div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 5, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.85 0.17 210)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="oklch(0.85 0.17 210)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.05)" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: "oklch(0.70 0.03 250)" }} axisLine={false} tickLine={false} minTickGap={20} />
            <YAxis
              tick={{ fontSize: 10, fill: "oklch(0.70 0.03 250)" }}
              axisLine={false}
              tickLine={false}
              domain={["dataMin", "dataMax"]}
              tickFormatter={(v) => v.toLocaleString("id-ID")}
              width={60}
            />
            <Tooltip
              contentStyle={{ background: "oklch(0.18 0.04 262)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 10, fontSize: 12 }}
              labelStyle={{ color: "oklch(0.85 0.17 210)", fontWeight: 600 }}
              formatter={(v: number, name) => [v.toLocaleString("id-ID"), name === "close" ? "Close" : name === "ma" ? "MA20" : name]}
            />
            <Area type="monotone" dataKey="close" stroke="oklch(0.85 0.17 210)" strokeWidth={2} fill="url(#priceFill)" />
            <Line type="monotone" dataKey="ma" stroke="oklch(0.82 0.16 85)" strokeWidth={1.5} dot={false} strokeDasharray="4 4" />
            {price.fair && <ReferenceLine y={price.fair} stroke="oklch(0.75 0.18 150)" strokeDasharray="6 4" label={{ value: `Wajar ${formatShort(price.fair)}`, position: "right", fill: "oklch(0.75 0.18 150)", fontSize: 10 }} />}
            {price.bestBuy && <ReferenceLine y={price.bestBuy} stroke="oklch(0.78 0.16 220)" strokeDasharray="2 4" label={{ value: `Best ${formatShort(price.bestBuy)}`, position: "left", fill: "oklch(0.78 0.16 220)", fontSize: 10 }} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Volume sub-chart */}
      <div className="mt-2 h-20">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
            <XAxis dataKey="date" hide />
            <YAxis hide />
            <Tooltip
              contentStyle={{ background: "oklch(0.18 0.04 262)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 10, fontSize: 11 }}
              formatter={(v: number) => [formatShort(v), "Volume"]}
              labelFormatter={(l) => `Tgl ${l}`}
            />
            <Bar dataKey="volume" radius={[2, 2, 0, 0]}>
              {chartData.map((c, i) => (
                <Cell key={i} fill={c.close >= c.open ? "oklch(0.78 0.20 150 / 0.55)" : "oklch(0.68 0.22 25 / 0.55)"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
        <Stat l="Open" v={formatIDR(price.open)} />
        <Stat l="High" v={formatIDR(price.high)} />
        <Stat l="Low" v={formatIDR(price.low)} />
        <Stat l="Prev Close" v={formatIDR(price.prevClose)} />
        <Stat l="Support" v={formatIDR(price.support)} color="text-bull" />
        <Stat l="Resistance" v={formatIDR(price.resistance)} color="text-bear" />
        <Stat l="MA20" v={formatIDR(technical.ma20)} />
        <Stat l="MA50" v={formatIDR(technical.ma50)} />
      </div>
    </div>
  );
}

function Legend({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <div className="flex items-center gap-1.5 text-muted-foreground">
      <span className="inline-block h-0.5 w-4" style={{ background: dashed ? `repeating-linear-gradient(90deg, ${color} 0 4px, transparent 4px 8px)` : color }} />
      {label}
    </div>
  );
}

/* ============================== SENTIMEN ============================== */
function SentimentCard({ analysis }: { analysis: StockAnalysis }) {
  const { sentiment } = analysis;
  const tone = sentiment.score > 15 ? "bull" : sentiment.score < -15 ? "bear" : "warn";
  const toneCls = tone === "bull" ? "text-bull" : tone === "bear" ? "text-bear" : "text-warn";
  // Gauge angle from -100..100 to -90..90 deg
  const angle = (sentiment.score / 100) * 90;

  return (
    <div className="glass-card p-5 h-full">
      <div className="flex items-center gap-2 mb-3">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary/30 to-chart-5/30 text-cyan-glow">
          <Sparkles className="h-4 w-4" />
        </div>
        <h2 className="font-bold">Analisa Sentimen</h2>
      </div>

      {/* Gauge */}
      <div className="relative mx-auto w-48 h-24 overflow-hidden">
        <div className="absolute inset-0 rounded-t-full"
          style={{ background: "conic-gradient(from 270deg, oklch(0.68 0.22 25) 0deg, oklch(0.82 0.17 75) 45deg, oklch(0.78 0.20 150) 90deg, transparent 180deg)" }}
        />
        <div className="absolute inset-2 rounded-t-full bg-background" />
        <div
          className="absolute bottom-0 left-1/2 origin-bottom h-[88px] w-1 bg-foreground rounded-full transition-transform"
          style={{ transform: `translateX(-50%) rotate(${angle}deg)` }}
        />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-3 w-3 rounded-full bg-foreground" />
      </div>
      <div className="text-center mt-2">
        <div className={`text-3xl font-black ${toneCls}`}>{sentiment.score > 0 ? "+" : ""}{sentiment.score}</div>
        <div className="text-sm text-muted-foreground">{sentiment.label}</div>
      </div>

      {/* Breakdown bar */}
      <div className="mt-4">
        <div className="flex h-2.5 rounded-full overflow-hidden bg-secondary">
          <div className="bg-bull" style={{ width: `${sentiment.breakdown.positive}%` }} title={`Positif ${sentiment.breakdown.positive}%`} />
          <div className="bg-warn" style={{ width: `${sentiment.breakdown.neutral}%` }} title={`Netral ${sentiment.breakdown.neutral}%`} />
          <div className="bg-bear" style={{ width: `${sentiment.breakdown.negative}%` }} title={`Negatif ${sentiment.breakdown.negative}%`} />
        </div>
        <div className="flex justify-between text-[10px] mt-1.5">
          <span className="text-bull">● Positif {sentiment.breakdown.positive}%</span>
          <span className="text-warn">● Netral {sentiment.breakdown.neutral}%</span>
          <span className="text-bear">● Negatif {sentiment.breakdown.negative}%</span>
        </div>
      </div>

      {/* Drivers */}
      <div className="mt-4 space-y-1.5">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Faktor pembentuk sentimen</div>
        {sentiment.drivers.map((d, i) => {
          const Icon = d.tone === "positive" ? CheckCircle2 : d.tone === "negative" ? XCircle : CircleDot;
          const c = d.tone === "positive" ? "text-bull" : d.tone === "negative" ? "text-bear" : "text-warn";
          return (
            <div key={i} className="flex items-start gap-2 rounded-lg bg-secondary/30 border border-border/40 p-2.5">
              <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${c}`} />
              <div className="min-w-0">
                <div className="text-xs font-semibold">{d.label}</div>
                <div className="text-[11px] text-muted-foreground">{d.reason}</div>
              </div>
            </div>
          );
        })}
      </div>

      {sentiment.keywords.length > 0 && (
        <div className="mt-4">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">Kata kunci</div>
          <div className="flex flex-wrap gap-1.5">
            {sentiment.keywords.map((k) => (
              <span key={k} className="text-[11px] px-2 py-0.5 rounded-full bg-secondary/60 border border-border/50 capitalize">{k}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================== FOREIGN FLOW ============================== */
function ForeignFlowCard({ analysis }: { analysis: StockAnalysis }) {
  const { flow } = analysis;
  const tone = flow.net > 0 ? "bull" : flow.net < 0 ? "bear" : "warn";

  // Data untuk chart: buy positif, sell negatif → tampak mirror seperti referensi PDF Stockbit
  const chartData = flow.history.map((d) => ({
    day: d.day,
    buy: d.buy,
    sell: -d.sell,
    net: d.net,
  }));

  return (
    <div className="glass-card p-5">
      <div className="flex items-start justify-between gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary/30 to-chart-5/30 text-cyan-glow">
            <Globe2 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-bold">Dana Asing (Foreign Flow)</h2>
            <p className="text-[11px] text-muted-foreground">7 hari terakhir · buy di atas, sell di bawah, garis = net flow</p>
          </div>
        </div>
        <span className={`text-xs px-2.5 py-1 rounded-full border ${tone === "bull" ? "border-bull/40 bg-bull/10 text-bull" : tone === "bear" ? "border-bear/40 bg-bear/10 text-bear" : "border-warn/40 bg-warn/10 text-warn"}`}>
          {flow.status === "Inflow" ? "🟢 Net Inflow" : flow.status === "Outflow" ? "🔴 Net Outflow" : "⚪ Netral"}
        </span>
      </div>

      <div className="grid sm:grid-cols-4 gap-3 mb-4">
        <FlowStat label="Total Buy 7H" value={formatIDR(flow.totalBuy)} color="text-bull" />
        <FlowStat label="Total Sell 7H" value={formatIDR(flow.totalSell)} color="text-bear" />
        <FlowStat label="Net Flow" value={`${flow.net >= 0 ? "+" : "-"}${formatIDR(Math.abs(flow.net))}`} color={tone === "bull" ? "text-bull" : "text-bear"} />
        <FlowStat label="Hari Net Buy" value={`${flow.history.filter((h) => h.net > 0).length} / 7`} />
      </div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 8, bottom: 0, left: 0 }} stackOffset="sign">
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: "oklch(0.70 0.03 250)" }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fontSize: 10, fill: "oklch(0.70 0.03 250)" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => formatShort(Math.abs(v))}
              width={55}
            />
            <ReferenceLine y={0} stroke="oklch(1 0 0 / 0.3)" />
            <Tooltip
              contentStyle={{ background: "oklch(0.18 0.04 262)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 10, fontSize: 12 }}
              formatter={(v: number, n) => {
                const label = n === "buy" ? "Foreign Buy" : n === "sell" ? "Foreign Sell" : "Net";
                return [formatIDR(Math.abs(v)), label];
              }}
            />
            <Bar dataKey="buy" stackId="flow" fill="oklch(0.78 0.20 150)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="sell" stackId="flow" fill="oklch(0.68 0.22 25)" radius={[0, 0, 4, 4]} />
            <Line type="monotone" dataKey="net" stroke="oklch(0.85 0.17 210)" strokeWidth={2.5} dot={{ r: 3, fill: "oklch(0.85 0.17 210)" }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 rounded-lg bg-secondary/30 border border-border/40 p-3 text-xs text-muted-foreground">
        💡 <strong className="text-foreground">Cara baca:</strong> Batang hijau (atas) = pembelian asing, batang merah (bawah) = penjualan asing. Garis cyan = selisih (net). Bila net konsisten positif beberapa hari, biasanya menandakan akumulasi asing.
      </div>
    </div>
  );
}

function FlowStat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-lg bg-secondary/40 p-3 border border-border/40">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`text-sm font-bold mt-1 ${color ?? ""}`}>{value}</div>
    </div>
  );
}

/* ============================== STRATEGI ============================== */
function StrategyCard({ analysis }: { analysis: StockAnalysis }) {
  const { strategy, price } = analysis;
  const actionTone =
    strategy.action === "Akumulasi Bertahap" ? "bull"
    : strategy.action === "Kurangi Posisi" ? "bear"
    : "warn";
  const toneCls = actionTone === "bull" ? "border-bull/40 bg-bull/10 text-bull"
    : actionTone === "bear" ? "border-bear/40 bg-bear/10 text-bear"
    : "border-warn/40 bg-warn/10 text-warn";

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary/30 to-chart-5/30 text-cyan-glow">
          <Target className="h-4 w-4" />
        </div>
        <h2 className="font-bold">Keputusan Strategi</h2>
      </div>

      <div className="flex items-start justify-between gap-3 mb-4 flex-wrap">
        <div>
          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-bold ${toneCls}`}>
            <Target className="h-4 w-4" /> {strategy.action}
          </div>
          <div className="text-xs text-muted-foreground mt-1.5">Horizon: <span className="text-foreground">{strategy.horizon}</span></div>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Confidence</div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <div className="h-1.5 w-20 rounded-full bg-secondary overflow-hidden">
              <div className="h-full bg-gradient-to-r from-cyan-glow to-primary" style={{ width: `${strategy.confidence}%` }} />
            </div>
            <span className="text-sm font-bold">{strategy.confidence}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        <PlanBox label="Area Entry" value={`${formatShort(strategy.entry.low)} – ${formatShort(strategy.entry.high)}`} accent="text-cyan-glow" />
        <PlanBox label="Stop Loss" value={formatShort(strategy.stopLoss)} accent="text-bear" />
        <PlanBox label="Harga Sekarang" value={formatShort(price.last)} />
      </div>

      <div className="rounded-lg bg-secondary/30 border border-border/40 p-3 mb-4">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Target harga (bertahap)</div>
        <div className="space-y-1.5">
          {strategy.targets.map((t, i) => {
            const upside = ((t - price.last) / price.last) * 100;
            return (
              <div key={i} className="flex items-center justify-between text-sm">
                <span>TP{i + 1} · <span className="text-foreground font-semibold">{formatIDR(t)}</span></span>
                <span className={upside >= 0 ? "text-bull" : "text-bear"}>{upside >= 0 ? "+" : ""}{upside.toFixed(1)}%</span>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Alasan</div>
        <ul className="space-y-1.5 text-sm text-muted-foreground">
          {strategy.reasons.map((r, i) => (
            <li key={i} className="flex gap-2"><span className="text-cyan-glow">•</span>{r}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function PlanBox({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="rounded-lg bg-secondary/40 p-2.5 border border-border/40">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`text-sm font-bold mt-0.5 ${accent ?? ""}`}>{value}</div>
    </div>
  );
}

/* ============================== RISIKO ============================== */
function RiskCard({ analysis }: { analysis: StockAnalysis }) {
  const { risk } = analysis;
  const toneCls = risk.level === "Rendah" ? "text-bull"
    : risk.level === "Tinggi" ? "text-bear"
    : "text-warn";
  const barColor = risk.level === "Rendah" ? "bg-bull"
    : risk.level === "Tinggi" ? "bg-bear"
    : "bg-warn";

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary/30 to-chart-5/30 text-cyan-glow">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <h2 className="font-bold">Manajemen Risiko</h2>
      </div>

      <div className="flex items-end justify-between mb-3">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Tingkat Risiko</div>
          <div className={`text-3xl font-black ${toneCls}`}>{risk.level}</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Risk Score</div>
          <div className="text-2xl font-bold">{risk.score}<span className="text-xs text-muted-foreground">/100</span></div>
        </div>
      </div>

      <div className="h-2 rounded-full bg-secondary overflow-hidden mb-1">
        <div className={`h-full ${barColor}`} style={{ width: `${risk.score}%` }} />
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground mb-4">
        <span>Aman</span><span>Sedang</span><span>Berisiko</span>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="rounded-lg bg-secondary/40 p-3 border border-border/40">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground flex items-center gap-1"><Gauge className="h-3 w-3" /> Maks Risiko / Trade</div>
          <div className="text-lg font-bold mt-0.5">{risk.maxRiskPerTradePct}%</div>
          <div className="text-[10px] text-muted-foreground">dari total modal</div>
        </div>
        <div className="rounded-lg bg-secondary/40 p-3 border border-border/40">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground flex items-center gap-1"><Target className="h-3 w-3" /> Saran Porsi</div>
          <div className="text-lg font-bold mt-0.5">{risk.suggestedPositionPct}%</div>
          <div className="text-[10px] text-muted-foreground">dari portofolio</div>
        </div>
      </div>

      <ul className="space-y-1.5 text-sm text-muted-foreground">
        {risk.points.map((p, i) => (
          <li key={i} className="flex gap-2"><ShieldCheck className="h-3.5 w-3.5 mt-1 shrink-0 text-cyan-glow" />{p}</li>
        ))}
      </ul>

      <div className="mt-4 rounded-lg bg-secondary/30 border border-border/40 p-3 text-xs text-muted-foreground">
        💡 <strong className="text-foreground">Aturan 1%:</strong> Banyak investor profesional tidak pernah merisikokan lebih dari 1% modal pada satu transaksi. Tentukan stop loss sebelum masuk, bukan setelah harga turun.
      </div>
    </div>
  );
}

/* ============================== TEKNIKAL ============================== */
function TechnicalCard({ analysis }: { analysis: StockAnalysis }) {
  const t = analysis.technical;
  const last = analysis.price.last;
  const trendTone = t.trend === "Bullish" ? "text-bull" : t.trend === "Bearish" ? "text-bear" : "text-warn";
  const TrendIcon = t.trend === "Bullish" ? TrendingUp : t.trend === "Bearish" ? TrendingDown : Minus;
  const notes: string[] = [];
  notes.push(last > t.ma20 ? "Harga di atas MA20 — momentum jangka pendek menguat." : "Harga di bawah MA20 — masih tertekan jangka pendek.");
  notes.push(t.rsi > 70 ? `RSI ${t.rsi} — overbought, waspada profit taking.`
    : t.rsi < 30 ? `RSI ${t.rsi} — oversold, potensi pembalikan.`
    : `RSI ${t.rsi} — area normal.`);
  notes.push(t.macd > 0 ? "MACD positif — momentum mendukung." : "MACD negatif — momentum belum mendukung.");

  const items = [
    { l: "MA20", v: formatIDR(t.ma20) },
    { l: "MA50", v: formatIDR(t.ma50) },
    { l: "MA200", v: formatIDR(t.ma200) },
    { l: "RSI(14)", v: String(t.rsi) },
    { l: "MACD", v: String(t.macd) },
    { l: "Trend", v: t.trend, color: trendTone },
  ];
  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary/30 to-chart-5/30 text-cyan-glow">
          <Activity className="h-4 w-4" />
        </div>
        <h2 className="font-bold">Analisa Teknikal</h2>
        <div className={`ml-auto flex items-center gap-1 text-sm font-bold ${trendTone}`}>
          <TrendIcon className="h-4 w-4" />{t.trend}
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {items.map((s) => (
          <div key={s.l} className="rounded-lg bg-secondary/40 p-2.5 border border-border/40">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.l}</div>
            <div className={`text-sm font-bold mt-0.5 truncate ${s.color ?? ""}`}>{s.v}</div>
          </div>
        ))}
      </div>
      <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
        {notes.map((n, i) => (
          <li key={i} className="flex gap-2"><span className="text-cyan-glow">•</span>{n}</li>
        ))}
      </ul>
    </div>
  );
}

/* ============================== FUNDAMENTAL ============================== */
function FundamentalCard({ analysis }: { analysis: StockAnalysis }) {
  const s = analysis.source;
  const ratings: { l: string; v: number | null }[] = [
    { l: "Kesehatan", v: s.kesehatan },
    { l: "Profitabilitas", v: s.profitabilitas },
    { l: "Efisiensi", v: s.efisiensi },
    { l: "Growth", v: s.growth },
    { l: "Dividend", v: s.dividend },
    { l: "Valuasi", v: s.valuasi },
    { l: "Earning Pred", v: s.earningPred },
    { l: "Overall", v: s.overallRating },
  ];
  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary/30 to-chart-5/30 text-cyan-glow">
          <Building2 className="h-4 w-4" />
        </div>
        <h2 className="font-bold">Ringkasan Fundamental</h2>
        <span className="ml-auto text-[10px] text-muted-foreground">Sumber: Google Sheets</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {ratings.map((r) => (
          <div key={r.l} className="rounded-lg bg-secondary/40 p-3 border border-border/40">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-muted-foreground">{r.l}</span>
              <span className="text-sm font-bold">{r.v?.toFixed(2) ?? "—"}</span>
            </div>
            <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
              <div
                className={`h-full ${r.v == null ? "bg-muted" : r.v >= 4 ? "bg-bull" : r.v >= 3 ? "bg-cyan-glow" : r.v >= 2 ? "bg-warn" : "bg-bear"}`}
                style={{ width: `${((r.v ?? 0) / 5) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 text-xs text-muted-foreground">
        Skor 1–5 ini diambil langsung dari sheet penilaian fundamental. Semakin tinggi, semakin baik.
      </div>
    </div>
  );
}

function Stat({ l, v, color }: { l: string; v: string; color?: string }) {
  return (
    <div className="rounded-lg bg-secondary/40 p-2.5 border border-border/40">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{l}</div>
      <div className={`text-sm font-bold mt-0.5 truncate ${color ?? ""}`}>{v}</div>
    </div>
  );
}
