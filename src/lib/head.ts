import { useEffect } from "react";

export interface HeadSpec {
  title: string;
  meta: { name?: string; property?: string; content: string }[];
  canonical: string;
  jsonLd: object;
}

const ATTR = "data-results-head";

/**
 * Writes the results page's SEO tags into the real <head>. In the production
 * Next.js version this is generateMetadata() + a server-rendered <script>; here it
 * is client-side so the Head inspector can show exactly what a crawler would get.
 */
export function useHead(spec: HeadSpec | null) {
  const key = spec ? JSON.stringify(spec) : "";
  useEffect(() => {
    if (!spec) return;
    const prevTitle = document.title;
    document.title = spec.title;
    const nodes: HTMLElement[] = [];
    const add = (el: HTMLElement) => {
      el.setAttribute(ATTR, "");
      document.head.appendChild(el);
      nodes.push(el);
    };
    for (const m of spec.meta) {
      const el = document.createElement("meta");
      if (m.name) el.setAttribute("name", m.name);
      if (m.property) el.setAttribute("property", m.property);
      el.setAttribute("content", m.content);
      add(el);
    }
    const link = document.createElement("link");
    link.rel = "canonical";
    link.href = spec.canonical;
    add(link);
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(spec.jsonLd, null, 2);
    add(s);
    return () => {
      nodes.forEach((n) => n.remove());
      document.title = prevTitle;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

export function readManagedHead(): string[] {
  const t = `<title>${document.title}</title>`;
  return [t, ...[...document.head.querySelectorAll(`[${ATTR}]`)].map((n) => n.outerHTML)];
}
