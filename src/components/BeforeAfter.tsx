import { useCallback, useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { SitePreview } from "./SitePreview";

export function BeforeAfter({ before, after, business, accent }: { before: string; after: string; business: string; accent: string }) {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef(false);

  const move = useCallback((clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(2, Math.min(98, ((clientX - r.left) / r.width) * 100)));
  }, []);

  return (
    <div
      ref={ref}
      className="relative select-none overflow-hidden rounded-2xl border border-line bg-white shadow-[0_20px_60px_-30px_rgba(15,23,42,.35)]"
      onPointerDown={(e) => { drag.current = true; (e.target as Element).setPointerCapture?.(e.pointerId); move(e.clientX); }}
      onPointerMove={(e) => drag.current && move(e.clientX)}
      onPointerUp={() => (drag.current = false)}
      role="slider"
      aria-label="Before and after comparison"
      aria-valuenow={Math.round(pos)}
      aria-valuemin={0}
      aria-valuemax={100}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") setPos((p) => Math.max(2, p - 4));
        if (e.key === "ArrowRight") setPos((p) => Math.min(98, p + 4));
      }}
    >
      <div className="flex items-center gap-1.5 border-b border-line bg-slate-50 px-3 py-2">
        <span className="size-2.5 rounded-full bg-slate-300" />
        <span className="size-2.5 rounded-full bg-slate-300" />
        <span className="size-2.5 rounded-full bg-slate-300" />
        <span className="ml-3 text-xs text-slate-500">Captured at go-live: {business}</span>
      </div>
      <div className="relative cursor-ew-resize">
        <SitePreview html={after} title={`${business}: new site`} height={720} />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <SitePreview html={before} title={`${business}: old site`} height={720} />
        </div>
        <span className="absolute bottom-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">Before</span>
        <span className="absolute bottom-3 right-3 rounded-full px-2.5 py-1 text-[11px] font-medium text-white" style={{ background: accent }}>After</span>
        <div className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(15,23,42,.15)]" style={{ left: `${pos}%` }}>
          <div className="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-slate-900/10">
            <ChevronsLeftRight className="size-4 text-slate-700" />
          </div>
        </div>
      </div>
    </div>
  );
}
