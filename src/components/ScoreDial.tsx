import { motion } from "framer-motion";

export function ScoreDial({ label, before, after, accent, size = 132 }: { label: string; before: number; after: number; accent: string; size?: number }) {
  const r = size / 2 - 10;
  const c = 2 * Math.PI * r;
  const ri = r - 14;
  const ci = 2 * Math.PI * ri;
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f1f5f9" strokeWidth={9} />
          <circle cx={size / 2} cy={size / 2} r={ri} fill="none" stroke="#f1f5f9" strokeWidth={6} />
          <motion.circle
            cx={size / 2} cy={size / 2} r={ri} fill="none" stroke="#cbd5e1" strokeWidth={6} strokeLinecap="round"
            strokeDasharray={ci} initial={{ strokeDashoffset: ci }} animate={{ strokeDashoffset: ci * (1 - before / 100) }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
          <motion.circle
            cx={size / 2} cy={size / 2} r={r} fill="none" stroke={accent} strokeWidth={9} strokeLinecap="round"
            strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - after / 100) }}
            transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span className="text-3xl font-semibold tabular-nums tracking-tight" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            {after}
          </motion.span>
          <span className="text-[11px] text-slate-400 tabular-nums">was {before}</span>
        </div>
      </div>
      <div className="text-center">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs font-medium text-emerald-600 tabular-nums">+{after - before} points</div>
      </div>
    </div>
  );
}
