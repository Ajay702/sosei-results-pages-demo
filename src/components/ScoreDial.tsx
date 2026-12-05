import { motion } from "framer-motion";

/** Before/after score for one engine: the new number, what it was, and two thin bars. */
export function ScoreDial({ label, before, after, accent }: { label: string; before: number; after: number; accent: string }) {
  return (
    <div>
      <div className="text-[13px] text-muted">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-[28px] font-semibold leading-none tabular-nums">{after}</span>
        <span className="text-[13px] tabular-nums text-muted">was {before}</span>
        <span className="ml-auto text-[13px] tabular-nums text-muted">+{after - before} points</span>
      </div>
      <div className="mt-3 space-y-1.5">
        <Bar value={before} color="#cfcdc6" />
        <Bar value={after} color={accent} />
      </div>
    </div>
  );
}

function Bar({ value, color }: { value: number; color: string }) {
  return (
    <div className="h-1 overflow-hidden rounded-full bg-subtle">
      <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.6, ease: "easeOut" }} />
    </div>
  );
}
