import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Minus, X } from "lucide-react";
import type { AuditResult } from "@/lib/audit";
import { cn } from "@/lib/utils";

export function CategoryDeltas({ before, after, accent }: { before: AuditResult; after: AuditResult; accent: string }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="divide-y divide-line border-y border-line">
      {after.categories.map((cat, i) => {
        const b = before.categories[i];
        const isOpen = open === cat.id;
        return (
          <div key={cat.id}>
            <button className="grid w-full grid-cols-[1fr_auto] items-center gap-6 py-4 text-left sm:grid-cols-[220px_1fr_auto]" onClick={() => setOpen(isOpen ? null : cat.id)}>
              <div>
                <div className="font-medium">{cat.label}</div>
                <div className="text-[13px] text-muted">{cat.engine === "google" ? "Google search" : "AI search"}</div>
              </div>
              <div className="col-span-2 row-start-2 space-y-1.5 sm:col-span-1 sm:row-start-auto">
                <Bar value={b.score} color="#cfcdc6" />
                <Bar value={cat.score} color={accent} delay={0.1 + i * 0.05} />
              </div>
              <div className="flex items-center gap-3">
                <span className="w-7 text-right tabular-nums text-faint">{b.score}</span>
                <span className="w-7 text-right font-semibold tabular-nums">{cat.score}</span>
                <span className="w-10 text-right text-[13px] tabular-nums text-muted">
                  {cat.score - b.score >= 0 ? "+" : ""}{cat.score - b.score}
                </span>
                <ChevronDown className={cn("size-4 text-faint transition-transform", isOpen && "rotate-180")} />
              </div>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="mb-5 overflow-hidden rounded-lg border border-line">
                    <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-line bg-canvas px-4 py-2 text-[11px] font-medium uppercase tracking-wide text-muted">
                      <span>Check</span><span>Old site</span><span>New site</span>
                    </div>
                    {cat.checks.map((c, j) => (
                      <div key={c.id} className="grid grid-cols-[1fr_1fr_1fr] gap-3 border-t border-line px-4 py-2.5 text-[13px] first:border-t-0 [&:nth-child(2)]:border-t-0">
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
    <div className="h-1 overflow-hidden rounded-full bg-subtle">
      <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }} />
    </div>
  );
}

function Cell({ score, detail }: { score: number; detail: string }) {
  const ok = score >= 0.99;
  const partial = score > 0 && !ok;
  return (
    <span className="flex items-start gap-1.5 text-muted">
      <span className={cn("mt-[3px] shrink-0", ok ? "text-ok" : partial ? "text-warn" : "text-bad")}>
        {ok ? <Check className="size-3.5" /> : partial ? <Minus className="size-3.5" /> : <X className="size-3.5" />}
      </span>
      <span className="break-words">{detail}</span>
    </span>
  );
}
