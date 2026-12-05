import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const VIEW_W = 1280;

/** Renders captured HTML in a sandboxed iframe at desktop width, scaled to fit. Scripts never run. */
export function SitePreview({ html, className, height = 800, title }: { html: string; className?: string; height?: number; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / VIEW_W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => setLoaded(false), [html]);

  return (
    <div ref={box} className={cn("relative w-full overflow-hidden bg-white", className)} style={{ height: height * scale || undefined, aspectRatio: scale ? undefined : `${VIEW_W}/${height}` }}>
      {!loaded && <div className="skeleton absolute inset-0" />}
      {scale > 0 && (
        <iframe
          title={title}
          srcDoc={html}
          sandbox=""
          loading="lazy"
          tabIndex={-1}
          onLoad={() => setLoaded(true)}
          className={cn("pointer-events-none absolute left-0 top-0 origin-top-left border-0 transition-opacity duration-500", loaded ? "opacity-100" : "opacity-0")}
          style={{ width: VIEW_W, height, transform: `scale(${scale})` }}
        />
      )}
    </div>
  );
}
