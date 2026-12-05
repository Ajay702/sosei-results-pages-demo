import { useMemo, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Bot, Inbox, MapPin, Search } from "lucide-react";
import { SitePreview } from "@/components/SitePreview";
import { Button } from "@/components/ui/button";
import { brandFor, type Brand } from "@/lib/brands";
import { useHead } from "@/lib/head";
import { isPublic, resultUrl } from "@/lib/seo";
import { useStore, type ResultSite } from "@/lib/store";
import { cn } from "@/lib/utils";
import { NotFound } from "./NotFound";

export default function ResultsIndex() {
  const { partner } = useParams();
  const brand = brandFor(partner);
  const { sites } = useStore();
  const visible = useMemo(() => (brand ? sites.filter((s) => isPublic(s, brand)) : []), [sites, brand]);
  const [industry, setIndustry] = useState("All");

  useHead(
    brand
      ? {
          title: `${brand.tagline}: real website rebuilds | ${brand.name}`,
          canonical: `${brand.origin}${brand.basePath}`,
          meta: [
            { name: "robots", content: visible.length ? "index, follow" : "noindex, follow" },
            { name: "description", content: `Before and after results from ${visible.length} published website rebuilds.` },
          ],
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: visible.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: resultUrl(brand, s.slug), name: s.business })),
          },
        }
      : null,
  );

  if (!brand) return <NotFound title="Unknown partner" />;

  const industries = ["All", ...Array.from(new Set(visible.map((s) => s.industry))).sort()];
  const shown = industry === "All" ? visible : visible.filter((s) => s.industry === industry);

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-slate-950 px-4 py-2 text-[13px] text-slate-400">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link to="/" className="flex items-center gap-1.5 hover:text-white"><ArrowLeft className="size-4" />Console</Link>
          <span>Public view of {brand.basePath}. Only opted-in pages appear{brand.whiteLabel ? " with partner reuse allowed" : ""}.</span>
        </div>
      </div>
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-2.5 px-6">
          <span className="flex size-7 items-center justify-center rounded-lg text-xs font-bold text-white" style={{ background: brand.accent }}>{brand.name[0]}</span>
          <span className="text-sm font-semibold tracking-tight">{brand.name}</span>
          <span className="text-sm text-slate-400">/ {brand.tagline}</span>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 pb-20 pt-12">
        <h1 className="text-4xl font-semibold tracking-tight">Real rebuilds, measured at go-live</h1>
        <p className="mt-3 max-w-xl text-muted">Every page here was published by the business owner. Scores compare the old site with the new one on the day it went live.</p>

        <div className="mt-8 flex flex-wrap gap-2">
          {industries.map((i) => {
            const n = i === "All" ? visible.length : visible.filter((s) => s.industry === i).length;
            return (
              <button
                key={i}
                onClick={() => setIndustry(i)}
                className={cn("rounded-full px-3.5 py-1.5 text-[13px] font-medium ring-1 transition-colors", industry === i ? "text-white ring-transparent" : "bg-white text-slate-600 ring-line hover:bg-slate-50")}
                style={industry === i ? { background: brand.ink } : undefined}
              >
                {i} <span className="ml-1 opacity-60">{n}</span>
              </button>
            );
          })}
        </div>

        {shown.length === 0 ? (
          <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-line py-20 text-center">
            <Inbox className="size-8 text-slate-300" />
            <h2 className="mt-3 font-semibold">No published results yet</h2>
            <p className="mt-1 max-w-sm text-sm text-muted">
              Pages show up here only after the owner switches on “Publish”{brand.whiteLabel ? " and allows partner reuse" : ""}.
            </p>
            <Button asChild variant="outline" className="mt-5"><Link to="/">Open the console</Link></Button>
          </div>
        ) : (
          <motion.div layout className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {shown.map((s) => <ResultCard key={s.slug} site={s} brand={brand} />)}
            </AnimatePresence>
          </motion.div>
        )}
      </main>
    </div>
  );
}

function ResultCard({ site, brand }: { site: ResultSite; brand: Brand }) {
  return (
    <motion.div layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}>
      <Link to={`${brand.basePath}/${site.slug}`} className="group block overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg">
        <div className="relative border-b border-line">
          <SitePreview html={site.newHtml} title={site.business} height={760} />
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium shadow-sm">{site.industry}</span>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <span className="font-semibold">{site.business}</span>
            <ArrowRight className="size-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-600" />
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-xs text-muted"><MapPin className="size-3" />{site.city}</div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[13px]">
            <Mini icon={<Search className="size-3.5" />} b={site.before.google} a={site.after.google} accent={brand.accent} />
            <Mini icon={<Bot className="size-3.5" />} b={site.before.ai} a={site.after.ai} accent={brand.accent} />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function Mini({ icon, b, a, accent }: { icon: ReactNode; b: number; a: number; accent: string }) {
  return (
    <span className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5">
      <span className="text-slate-400">{icon}</span>
      <span className="tabular-nums text-slate-400">{b}</span>
      <ArrowRight className="size-3 text-slate-300" />
      <span className="font-semibold tabular-nums" style={{ color: accent }}>{a}</span>
    </span>
  );
}
