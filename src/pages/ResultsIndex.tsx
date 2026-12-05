import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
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
      <div className="border-b border-line bg-subtle py-2 text-[13px] text-muted">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-6">
          <Link to="/" className="flex items-center gap-1.5 font-medium text-ink hover:underline"><ArrowLeft className="size-3.5" />Console</Link>
          <span>Public view of {brand.basePath}. Only opted-in pages appear{brand.whiteLabel ? " with partner reuse allowed" : ""}.</span>
        </div>
      </div>
      <header className="border-b border-line">
        <div className="mx-auto flex h-14 max-w-[1100px] items-center gap-2.5 px-6">
          <span className="size-3 rounded-sm" style={{ background: brand.accent }} />
          <span className="font-semibold">{brand.name}</span>
          <span className="text-muted">/ {brand.tagline}</span>
        </div>
      </header>
      <main className="mx-auto max-w-[1100px] px-6 pb-24 pt-14">
        <h1 className="text-[28px] font-semibold leading-tight">Real rebuilds, measured at go-live</h1>
        <p className="mt-3 max-w-[560px] text-muted">Every page here was published by the business owner. Scores compare the old site with the new one on the day it went live.</p>

        <div className="mt-10 flex flex-wrap gap-2">
          {industries.map((i) => {
            const n = i === "All" ? visible.length : visible.filter((s) => s.industry === i).length;
            return (
              <button
                key={i}
                onClick={() => setIndustry(i)}
                className={cn("rounded-md border px-3 py-1.5 text-[13px] font-medium transition-colors", industry === i ? "border-ink bg-white text-ink" : "border-line bg-white text-muted hover:text-ink")}
              >
                {i} <span className="ml-1 font-normal text-faint">{n}</span>
              </button>
            );
          })}
        </div>

        {shown.length === 0 ? (
          <div className="mt-8 rounded-lg border border-line px-6 py-14">
            <h2 className="font-semibold">No published results yet</h2>
            <p className="mt-1 max-w-sm text-[13px] text-muted">
              Pages show up here only after the owner switches on “Publish”{brand.whiteLabel ? " and allows partner reuse" : ""}.
            </p>
            <Button asChild variant="outline" className="mt-5"><Link to="/">Open the console</Link></Button>
          </div>
        ) : (
          <motion.div layout className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
    <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Link to={`${brand.basePath}/${site.slug}`} className="block overflow-hidden rounded-lg border border-line bg-white transition-colors hover:border-faint">
        <div className="border-b border-line">
          <SitePreview html={site.newHtml} title={site.business} height={760} />
        </div>
        <div className="p-4">
          <div className="font-semibold">{site.business}</div>
          <div className="mt-0.5 text-[13px] text-muted">{site.industry} · {site.city}</div>
          <dl className="mt-4 text-[13px]">
            <Mini label="Google search" b={site.before.google} a={site.after.google} />
            <Mini label="AI search" b={site.before.ai} a={site.after.ai} />
          </dl>
        </div>
      </Link>
    </motion.div>
  );
}

function Mini({ label, b, a }: { label: string; b: number; a: number }) {
  return (
    <div className="flex items-baseline justify-between border-t border-line py-2 last:pb-0">
      <dt className="text-muted">{label}</dt>
      <dd className="tabular-nums">
        <span className="text-faint">{b} → </span>
        <span className="font-semibold">{a}</span>
      </dd>
    </div>
  );
}
