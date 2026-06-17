export interface StockMeta {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
}

export const STOCK_DB: Record<string, StockMeta> = {
  BBCA: { symbol: "BBCA", name: "Bank Central Asia Tbk", sector: "Keuangan", industry: "Perbankan" },
  BBRI: { symbol: "BBRI", name: "Bank Rakyat Indonesia Tbk", sector: "Keuangan", industry: "Perbankan" },
  BMRI: { symbol: "BMRI", name: "Bank Mandiri Tbk", sector: "Keuangan", industry: "Perbankan" },
  BBNI: { symbol: "BBNI", name: "Bank Negara Indonesia Tbk", sector: "Keuangan", industry: "Perbankan" },
  TLKM: { symbol: "TLKM", name: "Telkom Indonesia Tbk", sector: "Telekomunikasi", industry: "Jasa Telekomunikasi" },
  ASII: { symbol: "ASII", name: "Astra International Tbk", sector: "Industri", industry: "Otomotif" },
  UNVR: { symbol: "UNVR", name: "Unilever Indonesia Tbk", sector: "Konsumer", industry: "Barang Konsumsi" },
  GOTO: { symbol: "GOTO", name: "GoTo Gojek Tokopedia Tbk", sector: "Teknologi", industry: "Internet & Mobilitas" },
  AMMN: { symbol: "AMMN", name: "Amman Mineral Internasional Tbk", sector: "Tambang", industry: "Logam & Mineral" },
  ANTM: { symbol: "ANTM", name: "Aneka Tambang Tbk", sector: "Tambang", industry: "Logam Mulia" },
  INDF: { symbol: "INDF", name: "Indofood Sukses Makmur Tbk", sector: "Konsumer", industry: "Makanan & Minuman" },
  ICBP: { symbol: "ICBP", name: "Indofood CBP Sukses Makmur Tbk", sector: "Konsumer", industry: "Makanan & Minuman" },
};

export const POPULAR_TICKERS = ["BBCA", "BBRI", "BMRI", "TLKM", "ASII", "UNVR", "GOTO", "AMMN"];

// Deterministic pseudo-random based on symbol
function seeded(symbol: string, salt = 0): number {
  let h = salt;
  for (let i = 0; i < symbol.length; i++) h = (h * 31 + symbol.charCodeAt(i)) >>> 0;
  return (h % 1000) / 1000;
}

export function getMockDetail(sym: string) {
  const symbol = sym.toUpperCase();
  const meta = STOCK_DB[symbol] ?? {
    symbol,
    name: `${symbol} Tbk`,
    sector: "Lainnya",
    industry: "Lainnya",
  };

  const basePrice = 500 + Math.floor(seeded(symbol, 1) * 9500);
  const changePct = (seeded(symbol, 7) - 0.5) * 6; // -3% .. +3%
  const last = Math.round(basePrice * (1 + changePct / 100));
  const open = Math.round(basePrice * (1 + (seeded(symbol, 3) - 0.5) * 0.02));
  const high = Math.max(last, open) + Math.round(basePrice * 0.01);
  const low = Math.min(last, open) - Math.round(basePrice * 0.01);
  const volume = Math.floor(seeded(symbol, 9) * 800_000_000) + 5_000_000;
  const value = Math.floor(volume * last);
  const marketCap = Math.floor(last * (1_000_000_000 + seeded(symbol, 11) * 80_000_000_000));

  // Intraday line
  const intraday = Array.from({ length: 30 }, (_, i) => {
    const t = i / 29;
    const noise = (seeded(symbol, 100 + i) - 0.5) * basePrice * 0.015;
    return {
      time: `${9 + Math.floor(t * 6)}:${String(Math.floor((t * 6 * 60) % 60)).padStart(2, "0")}`,
      price: Math.round(open + (last - open) * t + noise),
    };
  });

  // Sentiment
  const sentimentScore = Math.round((seeded(symbol, 21) - 0.5) * 180); // -90..90
  const sentimentLabel =
    sentimentScore > 55 ? "Sangat Positif"
    : sentimentScore > 15 ? "Positif"
    : sentimentScore > -15 ? "Netral"
    : sentimentScore > -55 ? "Negatif"
    : "Sangat Negatif";

  const allKeywords = [
    "laba naik", "aksi korporasi", "tekanan jual", "berita negatif",
    "akumulasi asing", "ekspansi", "dividen", "rumor merger",
    "downgrade analis", "upgrade rating", "volume meningkat",
  ];
  const keywords = allKeywords
    .map((k, i) => ({ k, s: seeded(symbol, 30 + i) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 5)
    .map((x) => x.k);

  // Foreign flow
  const fBuy = Math.floor(seeded(symbol, 40) * 500_000_000_000);
  const fSell = Math.floor(seeded(symbol, 41) * 500_000_000_000);
  const net = fBuy - fSell;
  const flowStatus = net > 0 ? "Foreign Inflow" : net < 0 ? "Foreign Outflow" : "Netral";
  const flowIndicator =
    Math.abs(net) < fBuy * 0.05 ? "Belum ada sinyal kuat" : net > 0 ? "Akumulasi asing" : "Distribusi asing";

  // 5 hari foreign flow
  const flowHistory = Array.from({ length: 5 }, (_, i) => {
    const buy = Math.floor(seeded(symbol, 50 + i) * 400_000_000_000);
    const sell = Math.floor(seeded(symbol, 60 + i) * 400_000_000_000);
    return { day: `H-${4 - i}`, buy, sell };
  });

  // Technical
  const ma20 = Math.round(last * (1 + (seeded(symbol, 71) - 0.5) * 0.04));
  const ma50 = Math.round(last * (1 + (seeded(symbol, 72) - 0.5) * 0.06));
  const ma200 = Math.round(last * (1 + (seeded(symbol, 73) - 0.5) * 0.12));
  const rsi = Math.round(20 + seeded(symbol, 74) * 60);
  const macd = +((seeded(symbol, 75) - 0.5) * 10).toFixed(2);
  const support = Math.round(low * 0.98);
  const resistance = Math.round(high * 1.02);
  const trend = changePct > 0.7 ? "Bullish" : changePct < -0.7 ? "Bearish" : "Sideways";

  // Fundamental
  const per = +(5 + seeded(symbol, 81) * 30).toFixed(2);
  const pbv = +(0.5 + seeded(symbol, 82) * 5).toFixed(2);
  const roe = +(2 + seeded(symbol, 83) * 28).toFixed(2);
  const eps = Math.round(50 + seeded(symbol, 84) * 800);
  const der = +(0.1 + seeded(symbol, 85) * 2).toFixed(2);
  const divYield = +(seeded(symbol, 86) * 7).toFixed(2);

  return {
    meta,
    price: {
      last, open, high, low, volume, value, marketCap,
      changePct: +changePct.toFixed(2),
      changeAbs: last - basePrice,
      volatility: +((high - low) / basePrice * 100).toFixed(2),
    },
    intraday,
    sentiment: { score: sentimentScore, label: sentimentLabel, keywords },
    flow: { buy: fBuy, sell: fSell, net, status: flowStatus, indicator: flowIndicator, history: flowHistory },
    technical: { ma20, ma50, ma200, rsi, macd, support, resistance, trend },
    fundamental: { per, pbv, roe, eps, der, divYield },
    updatedAt: new Date().toISOString(),
  };
}

export type StockDetail = ReturnType<typeof getMockDetail>;

export function formatIDR(n: number): string {
  if (n >= 1e12) return `Rp ${(n / 1e12).toFixed(2)} T`;
  if (n >= 1e9) return `Rp ${(n / 1e9).toFixed(2)} M`;
  if (n >= 1e6) return `Rp ${(n / 1e6).toFixed(2)} Jt`;
  return `Rp ${n.toLocaleString("id-ID")}`;
}

export function formatNum(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}M`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}Jt`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}rb`;
  return n.toLocaleString("id-ID");
}
