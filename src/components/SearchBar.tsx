import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

export function SearchBar({ size = "lg" }: { size?: "lg" | "md" }) {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const sym = q.trim().toUpperCase();
    if (!sym) return;
    navigate({ to: "/analisa/$symbol", params: { symbol: sym } });
  };
  const isLg = size === "lg";
  return (
    <form onSubmit={submit} className="w-full">
      <div className={`glass-card flex items-center gap-3 ${isLg ? "px-5 py-4" : "px-4 py-3"}`}>
        <Search className={`text-muted-foreground ${isLg ? "h-5 w-5" : "h-4 w-4"} shrink-0`} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari kode saham, contoh: BBCA, BBRI, TLKM…"
          className={`flex-1 bg-transparent outline-none placeholder:text-muted-foreground/70 ${isLg ? "text-lg" : "text-sm"}`}
        />
        <button
          type="submit"
          className={`shrink-0 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90 transition ${isLg ? "px-5 py-2 text-sm" : "px-3 py-1.5 text-xs"}`}
        >
          Analisa
        </button>
      </div>
    </form>
  );
}
