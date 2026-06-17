// Service: fetch near-realtime data saham dari Google Sheets CSV publik.
// Tidak membutuhkan API key, tidak menyimpan data sensitif.

export const SHEET_CSV_URL =
  "https://docs.google.com/spreadsheets/d/1bgUZPq2O4xB92STaS2S2NmmX0OT8RK-fGySim4llSAQ/export?format=csv&gid=0";

export interface SheetStockRow {
  no: string;
  saham: string;
  sektor: string;
  subSektor: string;
  hargaSekarang: number | null;
  hargaWajar: number | null;
  mos: string;
  bestBuy: number | null;
  jenisSaham: string;
  overallRating: number | null;
  kesehatan: number | null;
  profitabilitas: number | null;
  efisiensi: number | null;
  growth: number | null;
  dividend: number | null;
  valuasi: number | null;
  earningPred: number | null;
  raw: Record<string, string>;
}

// Minimal CSV parser (mendukung field ber-quote).
function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = false;
      } else cur += c;
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
      else if (c === "\r") { /* skip */ }
      else cur += c;
    }
  }
  if (cur.length > 0 || row.length > 0) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ""));
}

function toNum(v: string): number | null {
  if (!v) return null;
  const t = v.trim();
  if (!t || t === "n.a" || t === "-" || t.startsWith("#")) return null;
  const n = Number(t.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

export function parseSheetCSV(text: string): SheetStockRow[] {
  const rows = parseCSV(text);
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  const idx = (name: string) => headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());
  const iNo = idx("No");
  const iSaham = idx("Saham");
  const iSektor = idx("Sektor");
  const iSub = idx("Sub-sektor");
  const iHarga = idx("Harga Sekarang");
  const iWajar = idx("Harga Wajar");
  const iMos = idx("MOS");
  const iBest = idx("Best Buy");
  const iJenis = idx("Jenis Saham");
  const iRating = idx("Overal Rating");
  const iKes = idx("Kesehatan");
  const iProf = idx("Profitabilitas");
  const iEff = idx("Efisiensi");
  const iGrw = idx("Growth");
  const iDiv = idx("Dividend");
  const iVal = idx("Valuasi");
  const iEar = idx("Earning Pred");

  return rows.slice(1)
    .filter((r) => (r[iSaham] ?? "").trim() !== "")
    .map((r) => {
      const raw: Record<string, string> = {};
      headers.forEach((h, i) => { raw[h] = r[i] ?? ""; });
      return {
        no: r[iNo] ?? "",
        saham: (r[iSaham] ?? "").trim().toUpperCase(),
        sektor: r[iSektor] ?? "",
        subSektor: r[iSub] ?? "",
        hargaSekarang: toNum(r[iHarga] ?? ""),
        hargaWajar: toNum(r[iWajar] ?? ""),
        mos: (r[iMos] ?? "").trim(),
        bestBuy: toNum(r[iBest] ?? ""),
        jenisSaham: (r[iJenis] ?? "").trim(),
        overallRating: toNum(r[iRating] ?? ""),
        kesehatan: toNum(r[iKes] ?? ""),
        profitabilitas: toNum(r[iProf] ?? ""),
        efisiensi: toNum(r[iEff] ?? ""),
        growth: toNum(r[iGrw] ?? ""),
        dividend: toNum(r[iDiv] ?? ""),
        valuasi: toNum(r[iVal] ?? ""),
        earningPred: toNum(r[iEar] ?? ""),
        raw,
      };
    });
}

export async function fetchSheetStocks(signal?: AbortSignal): Promise<SheetStockRow[]> {
  // Cache-busting agar selalu fresh
  const url = `${SHEET_CSV_URL}&_=${Date.now()}`;
  const res = await fetch(url, { signal, cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  return parseSheetCSV(text);
}
