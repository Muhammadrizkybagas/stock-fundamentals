import { Link } from "@tanstack/react-router";
import { Activity, Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  { to: "/analisa", label: "Analisa" },
  { to: "/riwayat", label: "Riwayat" },
  { to: "/edukasi", label: "Edukasi" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 backdrop-blur-xl bg-background/70">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-primary to-chart-5 shadow-[var(--shadow-glow)]">
            <Activity className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-bold tracking-tight text-foreground">SahamAl</span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Analytics</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="px-4 py-2 text-sm text-muted-foreground rounded-md hover:text-foreground hover:bg-secondary/60 transition"
              activeProps={{ className: "px-4 py-2 text-sm rounded-md text-foreground bg-secondary/80" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <button
          className="md:hidden grid h-9 w-9 place-items-center rounded-md border border-border"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-border/60 px-4 py-3 flex flex-col gap-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="px-3 py-2 text-sm rounded-md hover:bg-secondary/60"
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
