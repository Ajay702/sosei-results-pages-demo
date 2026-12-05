/**
 * A small, deterministic on-page audit. It runs on the raw HTML captured at go-live
 * (old site vs rebuilt site) so the before/after numbers on a results page are
 * measured, not typed in. Checks are grouped like a typical "Google search" and
 * "AI search" audit so a real SOSEI audit payload could be mapped onto the same shape.
 */

export type Engine = "google" | "ai";

export interface Check {
  id: string;
  label: string;
  weight: number;
  /** 0..1 share of the weight earned */
  score: number;
  detail: string;
}

export interface Category {
  id: string;
  engine: Engine;
  label: string;
  score: number; // 0..100
  checks: Check[];
}

export interface AuditResult {
  google: number;
  ai: number;
  overall: number;
  categories: Category[];
  stats: { words: number; images: number; jsonLdTypes: string[] };
}

type CheckFn = (ctx: Ctx) => Omit<Check, "id" | "label" | "weight">;

interface Ctx {
  doc: Document;
  raw: string;
  text: string;
  words: number;
  jsonLd: Record<string, unknown>[];
  types: string[];
}

const LOCAL_TYPES = [
  "LocalBusiness", "Restaurant", "CafeOrCoffeeShop", "Bakery", "Plumber", "Electrician", "Dentist",
  "MedicalBusiness", "HomeAndConstructionBusiness", "ProfessionalService", "Store", "AutoRepair",
  "LegalService", "HealthAndBeautyBusiness", "FoodEstablishment", "BarOrPub", "Hotel", "RoofingContractor",
];

const STOP = new Set(["here", "with", "your", "from", "that", "this", "have", "they", "will", "what", "when", "also", "more", "than", "been", "were", "into", "only", "over", "every", "since", "click"]);

const pass = (detail: string) => ({ score: 1, detail });
const fail = (detail: string) => ({ score: 0, detail });
const part = (score: number, detail: string) => ({ score: Math.max(0, Math.min(1, score)), detail });

const meta = (d: Document, sel: string) => d.querySelector<HTMLMetaElement>(sel)?.getAttribute("content")?.trim() ?? "";

interface Def { id: string; label: string; weight: number; run: CheckFn }
interface CatDef { id: string; engine: Engine; label: string; checks: Def[] }

const CATEGORIES: CatDef[] = [
  {
    id: "meta", engine: "google", label: "Titles & snippets",
    checks: [
      { id: "title", label: "Descriptive page title", weight: 8, run: ({ doc }) => {
        const t = doc.title.trim();
        if (!t) return fail("No <title>");
        if (/^(home|welcome|index|untitled)/i.test(t) || t.length < 20) return part(0.25, `"${t}" is too generic (${t.length} chars)`);
        if (t.length > 70) return part(0.6, `${t.length} chars, will be truncated`);
        return pass(`"${t}" (${t.length} chars)`);
      } },
      { id: "desc", label: "Meta description", weight: 7, run: ({ doc }) => {
        const d = meta(doc, 'meta[name="description"]');
        if (!d) return fail("Missing");
        if (d.length < 70) return part(0.3, `Only ${d.length} chars: "${d}"`);
        if (d.length > 170) return part(0.7, `${d.length} chars, will be truncated`);
        return pass(`${d.length} chars`);
      } },
      { id: "canonical", label: "Canonical URL", weight: 4, run: ({ doc }) =>
        doc.querySelector('link[rel="canonical"]') ? pass("Present") : fail("Missing, duplicates can split ranking") },
    ],
  },
  {
    id: "content", engine: "google", label: "Content & headings",
    checks: [
      { id: "h1", label: "One clear H1", weight: 7, run: ({ doc }) => {
        const h = [...doc.querySelectorAll("h1")];
        if (h.length === 0) return fail("No H1");
        if (h.length > 1) return part(0.4, `${h.length} H1s`);
        const t = h[0].textContent?.trim() ?? "";
        return t.length < 12 ? part(0.6, `H1 "${t}" is thin`) : pass(`"${t}"`);
      } },
      { id: "h2", label: "Section headings", weight: 4, run: ({ doc }) => {
        const n = doc.querySelectorAll("h2").length;
        return n >= 2 ? pass(`${n} H2s`) : n === 1 ? part(0.5, "1 H2") : fail("No H2s");
      } },
      { id: "alt", label: "Image alt text", weight: 6, run: ({ doc }) => {
        const imgs = [...doc.querySelectorAll("img, [role=img]")];
        if (imgs.length === 0) return pass("No unlabelled images");
        const ok = imgs.filter((i) => (i.getAttribute("alt") ?? i.getAttribute("aria-label") ?? "").trim()).length;
        return part(ok / imgs.length, `${ok}/${imgs.length} images described`);
      } },
      { id: "links", label: "Descriptive link text", weight: 4, run: ({ doc }) => {
        const links = [...doc.querySelectorAll("a")];
        const bad = links.filter((a) => /^(click here|here|more|read more)$/i.test(a.textContent?.trim() ?? ""));
        return bad.length ? part(1 - bad.length / Math.max(links.length, 1), `${bad.length} "click here" links`) : pass(`${links.length} links OK`);
      } },
      { id: "stuffing", label: "No keyword stuffing", weight: 4, run: ({ doc, text }) => {
        const kw = meta(doc, 'meta[name="keywords"]');
        const all = text.toLowerCase().match(/[a-z]+/g) ?? [];
        const words = all.filter((w) => w.length >= 4 && !STOP.has(w));
        const freq: Record<string, number> = {};
        words.forEach((w) => (freq[w] = (freq[w] ?? 0) + 1));
        const top = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
        const density = top && all.length > 20 ? top[1] / all.length : 0;
        if (top && top[1] >= 5 && density > 0.05) return part(0.2, `"${top[0]}" repeated ${top[1]}× (${(density * 100).toFixed(0)}% of words)`);
        if (kw.split(",").length > 6) return part(0.6, "Stuffed meta keywords tag");
        return pass("Natural language");
      } },
    ],
  },
  {
    id: "tech", engine: "google", label: "Mobile & technical",
    checks: [
      { id: "viewport", label: "Mobile viewport", weight: 8, run: ({ doc }) =>
        doc.querySelector('meta[name="viewport"]') ? pass("Responsive viewport set") : fail("No viewport, fails mobile-friendly") },
      { id: "lang", label: "Language declared", weight: 3, run: ({ doc }) => {
        const l = doc.documentElement.getAttribute("lang");
        return l ? pass(`lang="${l}"`) : fail("No lang attribute");
      } },
      { id: "doctype", label: "HTML5 doctype", weight: 2, run: ({ raw }) =>
        /^\s*<!doctype html>/i.test(raw) ? pass("Present") : fail("Quirks mode") },
      { id: "legacy", label: "No legacy markup", weight: 4, run: ({ doc }) => {
        const n = doc.querySelectorAll("font, center, marquee, frameset, table[width] td[valign]").length;
        const layoutTables = doc.querySelectorAll("table[width]").length;
        const total = n + layoutTables;
        return total === 0 ? pass("Modern markup") : part(total > 3 ? 0 : 0.4, `${total} legacy/layout-table elements`);
      } },
    ],
  },
  {
    id: "schema", engine: "ai", label: "Structured data",
    checks: [
      { id: "jsonld", label: "JSON-LD present", weight: 8, run: ({ types }) =>
        types.length ? pass(types.join(", ")) : fail("No machine-readable data") },
      { id: "local", label: "Business entity with address", weight: 9, run: ({ jsonLd }) => {
        const biz = jsonLd.find((j) => LOCAL_TYPES.includes(String(j["@type"])));
        if (!biz) return fail("No LocalBusiness-type entity");
        return biz.address ? pass(`${biz["@type"]} with address`) : part(0.5, `${biz["@type"]} without address`);
      } },
      { id: "hours", label: "Opening hours", weight: 3, run: ({ jsonLd }) =>
        jsonLd.some((j) => j.openingHours || j.openingHoursSpecification) ? pass("Machine-readable hours") : fail("Hours not structured") },
      { id: "faq", label: "FAQ answers", weight: 5, run: ({ types }) =>
        types.includes("FAQPage") ? pass("FAQPage") : fail("No Q&A an assistant can quote") },
    ],
  },
  {
    id: "answer", engine: "ai", label: "Answerability",
    checks: [
      { id: "words", label: "Enough readable text", weight: 7, run: ({ words }) =>
        words >= 120 ? pass(`${words} words`) : part(words / 120, `Only ${words} words of text`) },
      { id: "landmarks", label: "Semantic landmarks", weight: 4, run: ({ doc }) => {
        const found = ["header", "main", "footer", "nav", "article"].filter((t) => doc.querySelector(t));
        return part(found.length / 4, found.length ? found.join(", ") : "Only <div>/<table>");
      } },
      { id: "phone", label: "Phone as text", weight: 5, run: ({ doc, text }) => {
        if (doc.querySelector('a[href^="tel:"]')) return pass("Tap-to-call link");
        return /(\+44|0)\s?\d{2,4}\s?\d{3}\s?\d{3,4}/.test(text) ? part(0.6, "Number in text, not linked") : fail("Phone only in an image or missing");
      } },
      { id: "address", label: "Address as text", weight: 4, run: ({ text }) =>
        /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/.test(text) ? pass("Postcode found in text") : fail("No address an assistant can read") },
    ],
  },
  {
    id: "share", engine: "ai", label: "Sharing & entity",
    checks: [
      { id: "ogt", label: "og:title", weight: 3, run: ({ doc }) => (meta(doc, 'meta[property="og:title"]') ? pass("Present") : fail("Missing")) },
      { id: "ogd", label: "og:description", weight: 3, run: ({ doc }) => (meta(doc, 'meta[property="og:description"]') ? pass("Present") : fail("Missing")) },
      { id: "ogi", label: "og:image", weight: 3, run: ({ doc }) => (meta(doc, 'meta[property="og:image"]') ? pass("Present") : fail("Link previews show no image")) },
    ],
  },
];

function collectJsonLd(doc: Document) {
  const out: Record<string, unknown>[] = [];
  doc.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
    try {
      const parsed = JSON.parse(s.textContent ?? "");
      const arr = Array.isArray(parsed) ? parsed : parsed["@graph"] ?? [parsed];
      out.push(...arr);
    } catch {
      /* invalid JSON-LD earns nothing */
    }
  });
  return out;
}

export function auditHtml(raw: string): AuditResult {
  const doc = new DOMParser().parseFromString(raw, "text/html");
  const jsonLd = collectJsonLd(doc);
  const clone = doc.body?.cloneNode(true) as HTMLElement | undefined;
  clone?.querySelectorAll("script,style,noscript").forEach((n) => n.remove());
  const text = (clone?.textContent ?? "").replace(/\s+/g, " ").trim();
  const ctx: Ctx = {
    doc, raw, text,
    words: text ? text.split(" ").length : 0,
    jsonLd,
    types: [...new Set(jsonLd.map((j) => String(j["@type"])))],
  };

  const categories: Category[] = CATEGORIES.map((c) => {
    const checks = c.checks.map((d) => ({ id: d.id, label: d.label, weight: d.weight, ...d.run(ctx) }));
    const possible = checks.reduce((s, x) => s + x.weight, 0);
    const earned = checks.reduce((s, x) => s + x.weight * x.score, 0);
    return { id: c.id, engine: c.engine, label: c.label, checks, score: Math.round((earned / possible) * 100) };
  });

  const engineScore = (e: Engine) => {
    const cs = categories.filter((c) => c.engine === e).flatMap((c) => c.checks);
    const possible = cs.reduce((s, x) => s + x.weight, 0);
    return Math.round((cs.reduce((s, x) => s + x.weight * x.score, 0) / possible) * 100);
  };
  const google = engineScore("google");
  const ai = engineScore("ai");
  return {
    google, ai, overall: Math.round((google + ai) / 2), categories,
    stats: { words: ctx.words, images: doc.querySelectorAll("img").length, jsonLdTypes: ctx.types },
  };
}
