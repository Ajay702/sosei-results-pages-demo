import { NavLink } from "react-router-dom";
import { LayoutDashboard, LayoutGrid, Handshake } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "./ui/badge";

export function AppHeader() {
  const link = ({ isActive }: { isActive: boolean }) =>
    cn("inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors [&_svg]:size-3.5", isActive ? "bg-slate-100 text-ink" : "text-slate-500 hover:text-ink");
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-7 items-center justify-center rounded-lg bg-ink text-[11px] font-bold text-white">R</div>
          <span className="text-sm font-semibold tracking-tight">Results pages</span>
          <Badge variant="outline" className="hidden sm:inline-flex">Unofficial demo for SOSEI</Badge>
        </div>
        <nav className="flex items-center gap-1">
          <NavLink to="/" end className={link}><LayoutDashboard />Console</NavLink>
          <NavLink to="/results" end className={link}><LayoutGrid />Public index</NavLink>
          <NavLink to="/p/harbor/results" className={link}><Handshake />Partner view</NavLink>
        </nav>
      </div>
    </header>
  );
}
