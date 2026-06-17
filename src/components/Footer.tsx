import { Activity } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/60 mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 grid gap-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-md bg-gradient-to-br from-primary to-chart-5">
              <Activity className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold">SahamAl Analytics</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground max-w-xs">
            Platform edukasi analisa saham Indonesia. Sederhana, modern, mudah dipahami pemula.
          </p>
        </div>
        <div className="text-sm">
          <h4 className="font-semibold mb-2">Disclaimer</h4>
          <p className="text-muted-foreground leading-relaxed">
            Data dan analisa pada website ini hanya untuk edukasi, bukan ajakan membeli atau menjual saham. Keputusan investasi tetap menjadi tanggung jawab masing-masing pengguna.
          </p>
        </div>
        <div className="text-sm">
          <h4 className="font-semibold mb-2">Catatan</h4>
          <p className="text-muted-foreground leading-relaxed">
            Saat ini berjalan dalam mode demo dengan data simulasi yang realistis. Siap dihubungkan ke API saham realtime.
          </p>
        </div>
      </div>
      <div className="border-t border-border/60 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} SahamAl — Untuk tujuan edukasi.
      </div>
    </footer>
  );
}
