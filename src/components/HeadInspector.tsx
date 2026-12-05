import { useEffect, useState } from "react";
import { Code2 } from "lucide-react";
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
    <div className={cn("overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-300", className)}>
      <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-2.5 text-xs text-slate-400">
        <Code2 className="size-3.5" /> document.head (live)
      </div>
      <pre className="overflow-auto p-4 font-mono text-[11px] leading-relaxed">
        {tags.map((t, i) => (
          <div key={i} className={cn("whitespace-pre-wrap break-all", t.includes('name="robots"') && (t.includes("noindex") ? "text-rose-300" : "text-emerald-300"))}>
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
        <span className="text-sky-300">{'<script type="application/ld+json">'}</span>
        {"\n"}
        <span className="text-amber-200/90">{body}</span>
        {"\n"}
        <span className="text-sky-300">{"</script>"}</span>
      </>
    );
  }
  return t;
}
