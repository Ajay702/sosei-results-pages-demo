import { useEffect, useState } from "react";
import { readManagedHead } from "@/lib/head";
import { cn } from "@/lib/utils";

/** Live view of the tags this page has written into document.head. */
export function HeadInspector({ className }: { className?: string }) {
  const [tags, setTags] = useState<string[]>([]);
  useEffect(() => {
    const update = () => setTags(readManagedHead().map((t) => t.replace(/ data-results-head=""/g, "")));
    update();
    const mo = new MutationObserver(update);
    mo.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
  }, []);

  return (
    <div className={cn("overflow-hidden rounded-lg border border-line bg-canvas", className)}>
      <div className="border-b border-line px-4 py-2 font-mono text-[13px] text-muted">document.head (live)</div>
      <pre className="overflow-auto p-4 font-mono text-[12px] leading-relaxed text-muted">
        {tags.map((t, i) => (
          <div key={i} className={cn("whitespace-pre-wrap break-all", t.includes('name="robots"') && (t.includes("noindex") ? "font-medium text-bad" : "font-medium text-ok"))}>
            {highlight(t)}
          </div>
        ))}
      </pre>
    </div>
  );
}

function highlight(t: string) {
  if (t.startsWith("<script")) {
    const body = t.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "");
    return (
      <>
        <span className="text-ink">{'<script type="application/ld+json">'}</span>
        {"\n"}
        <span>{body}</span>
        {"\n"}
        <span className="text-ink">{"</script>"}</span>
      </>
    );
  }
  return t;
}
