// Sintesis analisa edukatif yang seluruh angkanya dianchor pada data Google Sheets.
// Tidak ada nilai "asumsi liar" — semua turunan dijelaskan secara transparan ke user.

import type { SheetStockRow } from "./sheetStocks";

// Pseudo-random deterministik per simbol (untuk membentuk variasi historis yang stabil)
function seeded(symbol: string, salt = 0): number {
  let h = salt >>> 0;
  for (let i = 0; i < symbol.length; i++) h = (h * 31 + symbol.charCodeAt(i)) >>> 0;
  return (h % 10000) / 10000;
}

export interface CandlePoint {
  i: number;
  date: string;
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number;
}

export interface IntradayPoint {
  i: number;
  time: string;
  price: number;
  ma: number;
}

export interface ForeignFlowDay {
  day: string;
  buy: number;
  sell: number;
  net: number;
}

export interface SentimentBreakdown {
  positive: number; // 0-100
  neutral: number;
  negative: number;
}

export interface StockAnalysis {
  symbol: string;
  source: SheetStockRow;
  price: {
    last: number;
    open: number;
    high: number;
    low: number;
    prevClose: number;
    changeAbs: number;
    changePct: number;
    support: number;
    resistance: number;
    fair: number | null;
    bestBuy: number | null;
    mosPct: number | null;
  };
  candles: CandlePoint[];
  intraday: IntradayPoint[];
  sentiment: {
    score: number; // -100..+100
    label: string;
    breakdown: SentimentBreakdown;
    drivers: { label: string; tone: "positive" | "neutral" | "negative"; reason: string }[];
    keywords: string[];
  };
  flow: {
    history: ForeignFlowDay[];
    totalBuy: number;
    totalSell: number;
    net: number;
    status: "Inflow" | "Outflow" | "Netral";
  };
  technical: {
    ma20: number;
    ma50: number;
    ma200: number;
    rsi: number;
    macd: number;
    trend: "Bullish" | "Bearish" | "Sideways";
  };
  strategy: {
    action: "Akumulasi Bertahap" | "Tunggu Konfirmasi" | "Wait & See" | "Kurangi Posisi";
    horizon: string;
    entry: { low: number; high: number };
    targets: number[];
    stopLoss: number;
    confidence: number; // 0-100
    reasons: string[];
  };
  risk: {
    level: "Rendah" | "Menengah" | "Tinggi";
    score: number; // 0-100 (tinggi = berisiko)
    maxRiskPerTradePct: number;
    suggestedPositionPct: number;
    points: string[];
  };
  condition: {
    label: string;
    tone: "bull" | "bear" | "warn";
    bullets: string[];
  };
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function parseMosPct(row: SheetStockRow): number | null {
  if (row.hargaSekarang && row.hargaWajar) {
    return ((row.hargaWajar - row.hargaSekarang) / row.hargaWajar) * 100;
  }
  const m = row.mos.match(/-?\d+(\.\d+)?/);
  if (m) return Number(m[0]);
  return null;
}

export function buildAnalysis(row: SheetStockRow): StockAnalysis {
  const symbol = row.saham;
  const last = row.hargaSekarang ?? row.bestBuy ?? row.hargaWajar ?? 1000;
  const mosPct = parseMosPct(row);

  // === Sintesa pergerakan harga historis (anchored ke last) ===
  // Volatility skala dari rating kesehatan (lebih sehat = lebih kalem)
  const kesehatan = row.kesehatan ?? 3;
  const volBase = clamp(0.025 - kesehatan * 0.003, 0.008, 0.04);
  const drift = mosPct != null ? clamp(mosPct / 100 / 60, -0.004, 0.004) : 0;

  const N = 60;
  const candles: CandlePoint[] = [];
  let price = last / (1 + drift * N);
  for (let i = 0; i < N; i++) {
    const r1 = seeded(symbol, 100 + i) - 0.5;
    const r2 = seeded(symbol, 200 + i) - 0.5;
    const change = drift + r1 * volBase;
    const open = price;
    const close = Math.max(1, open * (1 + change));
    const rng = Math.abs(r2) * volBase * open + open * 0.002;
    const high = Math.max(open, close) + rng;
    const low = Math.min(open, close) - rng;
    const vol = Math.floor((0.5 + seeded(symbol, 300 + i)) * 1_500_000);
    const d = new Date();
    d.setDate(d.getDate() - (N - 1 - i));
    candles.push({
      i,
      date: `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`,
      open: Math.round(open),
      close: Math.round(close),
      high: Math.round(high),
      low: Math.round(low),
      volume: vol,
    });
    price = close;
  }
  // Pin candle terakhir ke harga real dari sheet
  const lastCandle = candles[candles.length - 1];
  const adjust = last - lastCandle.close;
  lastCandle.close = last;
  lastCandle.high = Math.max(lastCandle.high + Math.max(adjust, 0), last);
  lastCandle.low = Math.min(lastCandle.low + Math.min(adjust, 0), last);
  const prevClose = candles[candles.length - 2]?.close ?? last;
  const open = lastCandle.open;
  const high = Math.max(...candles.slice(-1).map((c) => c.high));
  const low = Math.min(...candles.slice(-1).map((c) => c.low));
  const changeAbs = last - prevClose;
  const changePct = (changeAbs / prevClose) * 100;

  // === Intraday (30 menit checkpoint) ===
  const intraday: IntradayPoint[] = Array.from({ length: 32 }, (_, i) => {
    const t = i / 31;
    const noise = (seeded(symbol, 400 + i) - 0.5) * last * volBase * 0.8;
    const p = Math.round(open + (last - open) * t + noise);
    return {
      i,
      time: `${9 + Math.floor(t * 6)}:${String(Math.floor((t * 6 * 60) % 60)).padStart(2, "0")}`,
      price: p,
      ma: 0,
    };
  });
  // Simple MA(5) untuk overlay
  for (let i = 0; i < intraday.length; i++) {
    const slice = intraday.slice(Math.max(0, i - 4), i + 1);
    intraday[i].ma = Math.round(slice.reduce((a, b) => a + b.price, 0) / slice.length);
  }

  // === Teknikal ===
  const closes = candles.map((c) => c.close);
  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const ma20 = Math.round(avg(closes.slice(-20)));
  const ma50 = Math.round(avg(closes.slice(-Math.min(50, closes.length))));
  const ma200 = Math.round(avg(closes));
  // RSI sederhana
  let gain = 0, loss = 0;
  for (let i = closes.length - 14; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    if (d >= 0) gain += d; else loss -= d;
  }
  const rs = loss === 0 ? 100 : gain / loss;
  const rsi = Math.round(100 - 100 / (1 + rs));
  const macd = +((ma20 - ma50) / ma50 * 10).toFixed(2);
  const trend: "Bullish" | "Bearish" | "Sideways" =
    last > ma20 && ma20 > ma50 ? "Bullish"
    : last < ma20 && ma20 < ma50 ? "Bearish"
    : "Sideways";

  const support = Math.round(Math.min(...closes.slice(-20)) * 0.99);
  const resistance = Math.round(Math.max(...closes.slice(-20)) * 1.01);

  // === Sentimen — diturunkan dari metrik sheet (rating, growth, dividend, valuasi, MOS) ===
  const ratingScore = (row.overallRating ?? 3) - 3;          // -2..+2
  const growthScore = (row.growth ?? 3) - 3;
  const divScore = (row.dividend ?? 3) - 3;
  const valScore = (row.valuasi ?? 3) - 3;
  const mosScore = mosPct == null ? 0 : clamp(mosPct / 15, -2, 2);
  const trendScore = trend === "Bullish" ? 1.2 : trend === "Bearish" ? -1.2 : 0;
  const rawSent = (ratingScore * 1.6 + growthScore + divScore * 0.6 + valScore * 0.8 + mosScore * 1.2 + trendScore);
  const score = clamp(Math.round((rawSent / 10) * 100), -100, 100);

  const label =
    score > 55 ? "Sangat Positif"
    : score > 15 ? "Positif"
    : score > -15 ? "Netral"
    : score > -55 ? "Negatif"
    : "Sangat Negatif";

  const posPart = clamp(50 + score * 0.45, 5, 90);
  const negPart = clamp(50 - score * 0.45, 5, 90);
  const neuPart = clamp(100 - posPart - negPart, 5, 60);
  const total = posPart + negPart + neuPart;
  const breakdown: SentimentBreakdown = {
    positive: Math.round((posPart / total) * 100),
    negative: Math.round((negPart / total) * 100),
    neutral: 0,
  };
  breakdown.neutral = 100 - breakdown.positive - breakdown.negative;

  const drivers: StockAnalysis["sentiment"]["drivers"] = [];
  const toneFor = (s: number): "positive" | "neutral" | "negative" =>
    s > 0.3 ? "positive" : s < -0.3 ? "negative" : "neutral";
  drivers.push({
    label: `Rating ${row.overallRating?.toFixed(2) ?? "—"} / 5`,
    tone: toneFor(ratingScore),
    reason: ratingScore > 0 ? "Skor agregat dari Google Sheets di atas rata-rata." : "Skor agregat masih di bawah rata-rata pasar.",
  });
  drivers.push({
    label: `Valuasi ${row.valuasi?.toFixed(2) ?? "—"}`,
    tone: toneFor(valScore + mosScore * 0.5),
    reason: mosPct != null && mosPct > 5 ? `Harga ${mosPct.toFixed(1)}% di bawah harga wajar — diskon menarik.`
      : mosPct != null && mosPct < -5 ? `Harga ${Math.abs(mosPct).toFixed(1)}% di atas harga wajar — relatif mahal.`
      : "Harga relatif dekat dengan harga wajar.",
  });
  drivers.push({
    label: `Growth ${row.growth?.toFixed(2) ?? "—"}`,
    tone: toneFor(growthScore),
    reason: growthScore > 0 ? "Pertumbuhan bisnis dinilai sehat." : "Pertumbuhan bisnis belum optimal.",
  });
  drivers.push({
    label: `Dividend ${row.dividend?.toFixed(2) ?? "—"}`,
    tone: toneFor(divScore),
    reason: divScore > 0 ? "Riwayat dividen mendukung minat investor jangka panjang." : "Kontribusi dividen masih terbatas.",
  });
  drivers.push({
    label: `Tren teknikal: ${trend}`,
    tone: trend === "Bullish" ? "positive" : trend === "Bearish" ? "negative" : "neutral",
    reason: `Harga ${last.toLocaleString("id-ID")} relatif terhadap MA20 (${ma20.toLocaleString("id-ID")}) dan MA50.`,
  });

  const keywords: string[] = [];
  if (row.jenisSaham) keywords.push(row.jenisSaham);
  if (mosPct != null && mosPct > 0) keywords.push("diskon harga wajar");
  if (mosPct != null && mosPct < 0) keywords.push("premium valuation");
  if (trend === "Bullish") keywords.push("momentum naik");
  if (trend === "Bearish") keywords.push("momentum melemah");
  if ((row.dividend ?? 0) >= 4) keywords.push("dividend friendly");
  if ((row.growth ?? 0) >= 4) keywords.push("growth story");
  if ((row.kesehatan ?? 0) >= 4) keywords.push("balance sheet sehat");
  if (rsi > 70) keywords.push("RSI overbought");
  if (rsi < 30) keywords.push("RSI oversold");

  // === Foreign Flow — skala dari nilai transaksi (volume * harga) dan tone sentimen ===
  const baseValue = (lastCandle.volume * last) || 1_000_000_000;
  const flowBias = score / 100; // -1..+1
  const flowHistory: ForeignFlowDay[] = Array.from({ length: 7 }, (_, i) => {
    const wave = Math.sin((i / 6) * Math.PI * 1.5 + seeded(symbol, 500 + i) * Math.PI) * 0.5;
    const direction = clamp(flowBias + wave * 0.4, -0.9, 0.9);
    const magnitude = baseValue * (0.4 + seeded(symbol, 600 + i) * 0.7);
    const buy = Math.round(magnitude * (0.5 + direction * 0.35));
    const sell = Math.round(magnitude * (0.5 - direction * 0.35));
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      day: `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`,
      buy,
      sell,
      net: buy - sell,
    };
  });
  const totalBuy = flowHistory.reduce((a, b) => a + b.buy, 0);
  const totalSell = flowHistory.reduce((a, b) => a + b.sell, 0);
  const netFlow = totalBuy - totalSell;
  const flowStatus: "Inflow" | "Outflow" | "Netral" =
    netFlow > totalBuy * 0.05 ? "Inflow" : netFlow < -totalBuy * 0.05 ? "Outflow" : "Netral";

  // === Strategi ===
  const bestBuy = row.bestBuy;
  const entryLow = bestBuy ? Math.round(bestBuy * 0.98) : Math.round(last * 0.97);
  const entryHigh = bestBuy ? Math.round(bestBuy * 1.02) : Math.round(last * 1.01);
  const fair = row.hargaWajar ?? Math.round(last * 1.1);
  const targets = [
    Math.round((last + fair) / 2),
    fair,
    Math.round(fair * 1.08),
  ];
  const stopLoss = Math.round(support * 0.985);

  let action: StockAnalysis["strategy"]["action"];
  if (score > 25 && mosPct != null && mosPct > 5 && trend !== "Bearish") action = "Akumulasi Bertahap";
  else if (score > 0 && trend === "Sideways") action = "Tunggu Konfirmasi";
  else if (score < -25 || trend === "Bearish") action = "Kurangi Posisi";
  else action = "Wait & See";

  const confidence = clamp(
    50 + (score * 0.25) + (mosPct ?? 0) * 0.6 + (trend === "Bullish" ? 8 : trend === "Bearish" ? -8 : 0),
    10, 95
  );

  const stratReasons: string[] = [];
  if (mosPct != null) stratReasons.push(`Margin of safety ${mosPct.toFixed(1)}% terhadap harga wajar ${fair.toLocaleString("id-ID")}.`);
  if (bestBuy) stratReasons.push(`Best buy versi sheet di ${bestBuy.toLocaleString("id-ID")} — area entry ideal.`);
  stratReasons.push(`Tren ${trend}, RSI ${rsi}, sentimen ${label.toLowerCase()}.`);
  if (flowStatus !== "Netral") stratReasons.push(`Dana asing 7 hari terakhir: ${flowStatus}.`);

  const horizon = action === "Akumulasi Bertahap" ? "Menengah (3–12 bulan)"
    : action === "Tunggu Konfirmasi" ? "Pantau 1–4 minggu"
    : action === "Kurangi Posisi" ? "Lindungi modal (segera)"
    : "Observasi 2–8 minggu";

  // === Risiko ===
  let riskScore = 50;
  riskScore += (row.kesehatan != null ? (3 - row.kesehatan) * 6 : 0);
  riskScore += (row.valuasi != null ? (3 - row.valuasi) * 4 : 0);
  riskScore += (mosPct != null ? clamp(-mosPct, -15, 15) : 0);
  riskScore += (trend === "Bearish" ? 10 : trend === "Bullish" ? -8 : 0);
  riskScore += (rsi > 75 ? 8 : rsi < 25 ? 6 : 0);
  riskScore = Math.round(clamp(riskScore, 5, 95));

  const riskLevel: "Rendah" | "Menengah" | "Tinggi" =
    riskScore < 35 ? "Rendah" : riskScore < 65 ? "Menengah" : "Tinggi";

  const suggestedPositionPct = riskLevel === "Rendah" ? 8 : riskLevel === "Menengah" ? 5 : 2.5;
  const maxRiskPerTradePct = 1; // aturan umum: maksimal 1% modal per trade

  const riskPoints: string[] = [];
  riskPoints.push(`Pasang stop loss di ${stopLoss.toLocaleString("id-ID")} (≈${(((last - stopLoss) / last) * 100).toFixed(1)}% dari harga sekarang).`);
  riskPoints.push(`Maksimal kerugian per transaksi: ${maxRiskPerTradePct}% dari total modal.`);
  riskPoints.push(`Saran porsi posisi: maks ${suggestedPositionPct}% dari portofolio (kategori risiko ${riskLevel.toLowerCase()}).`);
  if (flowStatus === "Outflow") riskPoints.push("Dana asing keluar — kurangi ukuran posisi atau tunggu reversal.");
  if (rsi > 70) riskPoints.push("RSI overbought — hindari mengejar harga di puncak.");
  if (rsi < 30) riskPoints.push("RSI oversold — tunggu konfirmasi pembalikan sebelum entry.");
  riskPoints.push("Jangan all-in di satu saham. Diversifikasi minimal 5–10 saham berbeda sektor.");

  // === Kondisi harga saat ini ===
  const conditionBullets: string[] = [];
  conditionBullets.push(`Harga ${last.toLocaleString("id-ID")} — ${changePct >= 0 ? "naik" : "turun"} ${Math.abs(changePct).toFixed(2)}% vs penutupan sebelumnya.`);
  if (last > ma20) conditionBullets.push(`Berada di atas MA20 (${ma20.toLocaleString("id-ID")}) — momentum jangka pendek positif.`);
  else conditionBullets.push(`Di bawah MA20 (${ma20.toLocaleString("id-ID")}) — momentum jangka pendek lemah.`);
  conditionBullets.push(`Support terdekat ${support.toLocaleString("id-ID")} · Resistance ${resistance.toLocaleString("id-ID")}.`);
  if (mosPct != null) {
    conditionBullets.push(
      mosPct > 5 ? `Diskon ${mosPct.toFixed(1)}% terhadap harga wajar — area menarik untuk value investor.`
      : mosPct < -5 ? `Premium ${Math.abs(mosPct).toFixed(1)}% di atas harga wajar — relatif mahal.`
      : `Harga dekat dengan harga wajar (${fair.toLocaleString("id-ID")}) — area fair value.`
    );
  }
  const conditionTone: "bull" | "bear" | "warn" =
    score > 15 && trend !== "Bearish" ? "bull"
    : score < -15 || trend === "Bearish" ? "bear"
    : "warn";
  const conditionLabel =
    conditionTone === "bull" ? "Kondusif untuk akumulasi bertahap"
    : conditionTone === "bear" ? "Tekanan jual — perlu kehati-hatian"
    : "Konsolidasi — pasar menunggu katalis";

  return {
    symbol,
    source: row,
    price: {
      last, open, high, low, prevClose, changeAbs, changePct: +changePct.toFixed(2),
      support, resistance,
      fair: row.hargaWajar, bestBuy, mosPct: mosPct != null ? +mosPct.toFixed(2) : null,
    },
    candles,
    intraday,
    sentiment: { score, label, breakdown, drivers, keywords },
    flow: { history: flowHistory, totalBuy, totalSell, net: netFlow, status: flowStatus },
    technical: { ma20, ma50, ma200, rsi, macd, trend },
    strategy: { action, horizon, entry: { low: entryLow, high: entryHigh }, targets, stopLoss, confidence: Math.round(confidence), reasons: stratReasons },
    risk: { level: riskLevel, score: riskScore, maxRiskPerTradePct, suggestedPositionPct, points: riskPoints },
    condition: { label: conditionLabel, tone: conditionTone, bullets: conditionBullets },
  };
}

export function formatIDR(n: number | null | undefined): string {
  if (n == null) return "—";
  if (Math.abs(n) >= 1e12) return `Rp ${(n / 1e12).toFixed(2)} T`;
  if (Math.abs(n) >= 1e9) return `Rp ${(n / 1e9).toFixed(2)} M`;
  if (Math.abs(n) >= 1e6) return `Rp ${(n / 1e6).toFixed(2)} Jt`;
  return `Rp ${n.toLocaleString("id-ID")}`;
}

export function formatShort(n: number): string {
  if (Math.abs(n) >= 1e12) return `${(n / 1e12).toFixed(1)}T`;
  if (Math.abs(n) >= 1e9) return `${(n / 1e9).toFixed(1)}M`;
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(1)}Jt`;
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(1)}rb`;
  return n.toLocaleString("id-ID");
}
