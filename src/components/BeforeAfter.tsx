import { useCallback, useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { SitePreview } from "./SitePreview";

export function BeforeAfter({ before, after, business }: { before: string; after: string; business: string }) {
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
      className="relative select-none overflow-hidden rounded-lg border border-line bg-white"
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
      <div className="border-b border-line px-4 py-2.5 text-[13px] text-muted">Captured at go-live: {business}</div>
      <div className="relative cursor-ew-resize">
        <SitePreview html={after} title={`${business}: new site`} height={720} />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <SitePreview html={before} title={`${business}: old site`} height={720} />
        </div>
        <span className="absolute bottom-3 left-3 rounded-md border border-line bg-white px-2 py-1 text-[13px] font-medium">Before</span>
        <span className="absolute bottom-3 right-3 rounded-md border border-line bg-white px-2 py-1 text-[13px] font-medium">After</span>
        <div className="absolute inset-y-0 w-px bg-ink" style={{ left: `${pos}%` }}>
          <div className="absolute top-1/2 left-1/2 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ink bg-white">
            <ChevronsLeftRight className="size-4" />
          </div>
        </div>
      </div>
    </div>
  );
}
