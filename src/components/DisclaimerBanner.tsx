import { Info } from "lucide-react";

export function DisclaimerBanner() {
  return (
    <div className="glass-card flex items-start gap-3 p-3 text-xs text-muted-foreground">
      <Info className="h-4 w-4 mt-0.5 text-cyan-glow shrink-0" />
      <p>
        <span className="font-medium text-foreground">Edukasi saja.</span>{" "}
        Data dan analisa pada website ini hanya untuk edukasi, bukan ajakan membeli atau menjual saham. Keputusan investasi tetap menjadi tanggung jawab masing-masing pengguna.
      </p>
    </div>
  );
}
