import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

export function AppHeader() {
  const link = ({ isActive }: { isActive: boolean }) =>
    cn("border-b-2 py-[17px] text-[13px] font-medium transition-colors", isActive ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink");
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between px-6">
        <div className="flex items-baseline gap-3">
          <span className="text-[15px] font-semibold">Results pages</span>
          <span className="hidden text-[13px] text-faint sm:inline">Unofficial demo for SOSEI</span>
        </div>
        <nav className="flex items-center gap-6">
          <NavLink to="/" end className={link}>Console</NavLink>
          <NavLink to="/results" end className={link}>Public index</NavLink>
          <NavLink to="/p/harbor/results" className={link}>Partner view</NavLink>
        </nav>
      </div>
    </header>
  );
}
