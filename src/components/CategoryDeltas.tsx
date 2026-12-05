import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Check, ChevronDown, Search, X } from "lucide-react";
import type { AuditResult } from "@/lib/audit";
import { cn } from "@/lib/utils";

export function CategoryDeltas({ before, after, accent }: { before: AuditResult; after: AuditResult; accent: string }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="divide-y divide-line">
      {after.categories.map((cat, i) => {
        const b = before.categories[i];
        const isOpen = open === cat.id;
        return (
          <div key={cat.id}>
            <button className="grid w-full grid-cols-[1fr_auto] items-center gap-4 py-4 text-left sm:grid-cols-[200px_1fr_auto]" onClick={() => setOpen(isOpen ? null : cat.id)}>
              <div className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-md bg-slate-100 text-slate-500">
                  {cat.engine === "google" ? <Search className="size-3.5" /> : <Bot className="size-3.5" />}
                </span>
                <div>
                  <div className="text-sm font-medium">{cat.label}</div>
                  <div className="text-[11px] uppercase tracking-wide text-slate-400">{cat.engine === "google" ? "Google search" : "AI search"}</div>
                </div>
              </div>
              <div className="col-span-2 row-start-2 space-y-1.5 sm:col-span-1 sm:row-start-auto">
                <Bar value={b.score} color="#cbd5e1" />
                <Bar value={cat.score} color={accent} delay={0.1 + i * 0.05} />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm tabular-nums text-slate-400">{b.score}</span>
                <span className="w-9 text-sm font-semibold tabular-nums">{cat.score}</span>
                <span className="w-12 rounded-full bg-emerald-50 py-0.5 text-center text-xs font-medium text-emerald-700 tabular-nums">
                  {cat.score - b.score >= 0 ? "+" : ""}{cat.score - b.score}
                </span>
                <ChevronDown className={cn("size-4 text-slate-400 transition-transform", isOpen && "rotate-180")} />
              </div>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="mb-4 overflow-hidden rounded-xl border border-line">
                    <div className="grid grid-cols-[1fr_1fr_1fr] bg-slate-50 px-4 py-2 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                      <span>Check</span><span>Old site</span><span>New site</span>
                    </div>
                    {cat.checks.map((c, j) => (
                      <div key={c.id} className="grid grid-cols-[1fr_1fr_1fr] gap-3 border-t border-line px-4 py-2.5 text-[13px]">
                        <span className="font-medium">{c.label}</span>
                        <Cell score={b.checks[j].score} detail={b.checks[j].detail} />
                        <Cell score={c.score} detail={c.detail} />
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

function Bar({ value, color, delay = 0 }: { value: number; color: string; delay?: number }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
      <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }} />
    </div>
  );
}

function Cell({ score, detail }: { score: number; detail: string }) {
  const ok = score >= 0.99;
  const partial = score > 0 && !ok;
  return (
    <span className="flex items-start gap-1.5 text-slate-600">
      <span className={cn("mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full", ok ? "bg-emerald-100 text-emerald-700" : partial ? "bg-amber-100 text-amber-700" : "bg-rose-100 text-rose-600")}>
        {ok ? <Check className="size-2.5" strokeWidth={3} /> : partial ? <span className="text-[9px] font-bold">~</span> : <X className="size-2.5" strokeWidth={3} />}
      </span>
      <span className="break-words">{detail}</span>
    </span>
  );
}
