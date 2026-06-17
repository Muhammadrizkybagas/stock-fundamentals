import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, GraduationCap } from "lucide-react";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";

export const Route = createFileRoute("/edukasi")({
  head: () => ({
    meta: [
      { title: "Edukasi Saham — SahamAl" },
      { name: "description", content: "Modul edukasi singkat tentang saham, sentimen, dana asing, teknikal, dan fundamental untuk pemula." },
    ],
  }),
  component: EdukasiPage,
});

interface Modul {
  id: string;
  title: string;
  level: "Pemula" | "Menengah";
  body: React.ReactNode;
}

const MODULES: Modul[] = [
  {
    id: "apa-itu-saham",
    title: "Apa itu saham?",
    level: "Pemula",
    body: (
      <>
        <p>Saham adalah bukti kepemilikan sebagian kecil dari sebuah perusahaan yang terdaftar di bursa. Ketika kamu membeli saham, kamu menjadi pemegang saham dengan hak tertentu, seperti memperoleh dividen jika dibagikan.</p>
        <p className="mt-2"><span className="text-foreground font-medium">Contoh:</span> Membeli 1 lot (100 lembar) BBCA berarti kamu memiliki 100 lembar saham PT Bank Central Asia Tbk.</p>
      </>
    ),
  },
  {
    id: "cara-baca-harga",
    title: "Cara membaca harga saham",
    level: "Pemula",
    body: (
      <>
        <p>Harga saham bergerak setiap detik selama jam bursa. Ada beberapa angka penting:</p>
        <ul className="mt-2 list-disc list-inside space-y-1 text-muted-foreground">
          <li><b className="text-foreground">Open</b> — harga pembukaan hari ini.</li>
          <li><b className="text-foreground">High / Low</b> — harga tertinggi & terendah hari ini.</li>
          <li><b className="text-foreground">Last</b> — harga transaksi terakhir.</li>
          <li><b className="text-foreground">Volume</b> — jumlah lembar yang diperdagangkan.</li>
        </ul>
      </>
    ),
  },
  {
    id: "sentimen",
    title: "Apa itu analisa sentimen?",
    level: "Pemula",
    body: <p>Analisa sentimen mencoba menangkap kecenderungan opini pasar terhadap suatu saham — apakah cenderung positif, negatif, atau netral. Datanya berasal dari berita, headline, dan diskusi pasar. Skor sentimen tinggi bukan jaminan harga naik, melainkan indikasi suasana pasar.</p>,
  },
  {
    id: "dana-asing",
    title: "Apa itu dana asing?",
    level: "Pemula",
    body: <p>Dana asing menunjukkan transaksi yang dilakukan investor asing terhadap suatu saham. Karena nilainya biasanya besar, arus dana asing sering dipantau sebagai indikasi minat investor institusi global.</p>,
  },
  {
    id: "foreign-buy-sell",
    title: "Cara membaca foreign buy dan foreign sell",
    level: "Pemula",
    body: (
      <>
        <p><b className="text-foreground">Foreign Buy</b> adalah total nilai pembelian oleh asing, sedangkan <b className="text-foreground">Foreign Sell</b> adalah total penjualan. Selisihnya disebut <b className="text-foreground">Net Foreign</b>:</p>
        <ul className="mt-2 list-disc list-inside space-y-1 text-muted-foreground">
          <li>Net positif → <span className="text-bull">Foreign Inflow</span> (asing akumulasi).</li>
          <li>Net negatif → <span className="text-bear">Foreign Outflow</span> (asing distribusi).</li>
        </ul>
      </>
    ),
  },
  {
    id: "teknikal",
    title: "Apa itu analisa teknikal?",
    level: "Menengah",
    body: <p>Analisa teknikal mempelajari pergerakan harga dan volume historis untuk memperkirakan kemungkinan arah harga ke depan. Indikator umum: Moving Average (MA), RSI, MACD, Support, dan Resistance.</p>,
  },
  {
    id: "fundamental",
    title: "Apa itu fundamental?",
    level: "Menengah",
    body: <p>Analisa fundamental melihat kondisi bisnis perusahaan: laba, ekuitas, utang, dan rasio seperti PER, PBV, ROE, dan DER. Tujuannya menilai apakah harga saham wajar dibanding kinerja perusahaan.</p>,
  },
  {
    id: "risiko",
    title: "Risiko dalam investasi saham",
    level: "Pemula",
    body: <p>Saham memiliki potensi imbal hasil tinggi sekaligus risiko kerugian. Harga bisa turun karena kondisi pasar, sektor, atau perusahaan. Jangan pernah berinvestasi dengan uang yang akan kamu butuhkan dalam waktu dekat.</p>,
  },
  {
    id: "ikut-sinyal",
    title: "Kenapa tidak boleh hanya ikut sinyal?",
    level: "Pemula",
    body: <p>Sinyal beli/jual yang beredar sering tidak menjelaskan asumsi, risiko, atau konteks. Tanpa pemahaman, kamu jadi tergantung pada orang lain. Pelajari logika di balik datanya, bukan hanya hasil akhirnya.</p>,
  },
  {
    id: "cara-pakai",
    title: "Cara menggunakan dashboard ini",
    level: "Pemula",
    body: (
      <>
        <p>Langkah singkat:</p>
        <ol className="mt-2 list-decimal list-inside space-y-1 text-muted-foreground">
          <li>Ketik kode saham di kolom pencarian (contoh: BBCA).</li>
          <li>Lihat ringkasan harga, sentimen, dan dana asing.</li>
          <li>Bandingkan indikator teknikal & fundamental.</li>
          <li>Baca kesimpulan edukatif di bagian bawah halaman analisa.</li>
        </ol>
      </>
    ),
  },
];

const FAQ = [
  { q: "Apakah ini aplikasi trading?", a: "Bukan. SahamAl adalah platform edukasi. Tidak ada eksekusi order, tidak ada rekomendasi mutlak." },
  { q: "Apakah datanya realtime?", a: "Saat ini berjalan dalam mode demo dengan data simulasi. Struktur sudah siap dihubungkan ke API saham realtime." },
  { q: "Apakah perlu daftar?", a: "Tidak. Kamu bisa langsung mencari kode saham tanpa login." },
  { q: "Di mana riwayat saya disimpan?", a: "Disimpan secara lokal di browser kamu menggunakan localStorage." },
];

function EdukasiPage() {
  const [active, setActive] = useState(MODULES[0].id);
  const current = MODULES.find((m) => m.id === active) ?? MODULES[0];
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3">
        <GraduationCap className="h-7 w-7 text-cyan-glow" />
        <h1 className="text-3xl font-black">Edukasi Saham</h1>
      </div>
      <p className="text-muted-foreground mt-2 max-w-2xl">Modul singkat untuk memahami istilah dan konsep di dashboard SahamAl. Cocok untuk pemula.</p>

      <div className="mt-8 grid lg:grid-cols-[260px_1fr] gap-6">
        {/* Sidebar */}
        <aside className="glass-card p-3 h-fit lg:sticky lg:top-20">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-2 py-2">Materi</div>
          <nav className="flex flex-col">
            {MODULES.map((m) => (
              <button
                key={m.id}
                onClick={() => setActive(m.id)}
                className={`text-left px-3 py-2 rounded-md text-sm transition flex items-center justify-between gap-2 ${
                  active === m.id ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                }`}
              >
                <span className="truncate">{m.title}</span>
                <span className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded-full border ${
                  m.level === "Pemula" ? "border-bull/40 text-bull bg-bull/10" : "border-cyan-glow/40 text-cyan-glow bg-cyan-glow/10"
                }`}>{m.level}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <div className="space-y-6">
          <article className="glass-card p-6 sm:p-8">
            <div className="flex items-center gap-2 text-cyan-glow">
              <BookOpen className="h-5 w-5" />
              <span className="text-xs uppercase tracking-wider">Materi</span>
            </div>
            <h2 className="mt-2 text-2xl font-bold">{current.title}</h2>
            <span className={`inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full border ${
              current.level === "Pemula" ? "border-bull/40 text-bull bg-bull/10" : "border-cyan-glow/40 text-cyan-glow bg-cyan-glow/10"
            }`}>{current.level}</span>
            <div className="mt-5 text-sm leading-relaxed text-muted-foreground space-y-2">
              {current.body}
            </div>
          </article>

          <section className="glass-card p-6 sm:p-8">
            <h3 className="text-lg font-bold">FAQ</h3>
            <Accordion type="single" collapsible className="mt-3">
              {FAQ.map((f, i) => (
                <AccordionItem key={i} value={`item-${i}`} className="border-border/40">
                  <AccordionTrigger className="text-left text-sm">{f.q}</AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          <DisclaimerBanner />
        </div>
      </div>
    </div>
  );
}
