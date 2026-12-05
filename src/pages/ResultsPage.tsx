import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { BeforeAfter } from "@/components/BeforeAfter";
import { CategoryDeltas } from "@/components/CategoryDeltas";
import { HeadInspector } from "@/components/HeadInspector";
import { ScoreDial } from "@/components/ScoreDial";
import { SharePanel } from "@/components/SharePanel";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { brandFor, PARTNERS, SOSEI, type Brand } from "@/lib/brands";
import { useHead } from "@/lib/head";
import { buildHead, isPublic } from "@/lib/seo";
import { useStore, type ResultSite } from "@/lib/store";
import { cn, formatDate } from "@/lib/utils";
import { NotFound } from "./NotFound";

export default function ResultsPage() {
  const { slug = "", partner } = useParams();
  const { get } = useStore();
  const brand = brandFor(partner);
  const site = get(slug);
  useHead(site && brand ? buildHead(site, brand) : null);

  if (!brand) return <NotFound title="Unknown partner" body={`There is no partner called "${partner}".`} />;
  if (!site) return <NotFound title="No results page here" body={`Nothing has been published at ${brand.basePath}/${slug}.`} />;
  return <Page site={site} brand={brand} />;
}

function Page({ site, brand }: { site: ResultSite; brand: Brand }) {
  const [inspect, setInspect] = useState(false);
  const pub = isPublic(site, brand);
  const blockedForPartner = brand.whiteLabel && !site.consent.partnerReuse;
  const checks = site.after.categories.reduce((n, c) => n + c.checks.length, 0);

  return (
    <div className="min-h-screen bg-white">
      <OwnerBar site={site} brand={brand} inspect={inspect} setInspect={setInspect} />

      <div className={cn("transition-[padding] duration-200", inspect && "xl:pr-[460px]")}>
        <StatusBanner pub={pub} brand={brand} blocked={blockedForPartner} />

        {/* Brand header */}
        <header className="border-b border-line">
          <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between px-6">
            <Link to={brand.basePath} className="flex items-center gap-2.5">
              <span className="size-3 rounded-sm" style={{ background: brand.accent }} />
              <span className="font-semibold">{brand.name}</span>
              <span className="text-muted">/ {brand.tagline}</span>
            </Link>
            <Link to={brand.basePath} className="text-[13px] font-medium text-muted hover:text-ink">All results</Link>
          </div>
        </header>

        {blockedForPartner ? (
          <div className="mx-auto max-w-[1100px] px-6 py-24">
            <div className="max-w-md">
              <h1 className="text-[18px] font-semibold">Not shared with partners</h1>
              <p className="mt-2 text-muted">The owner of {site.business} hasn't allowed hosting partners to reuse this results page. Turn on “Partner reuse” in the owner bar to preview it.</p>
            </div>
          </div>
        ) : (
          <main className="mx-auto max-w-[1100px] px-6 pb-24">
            {/* Hero */}
            <section className="grid gap-x-20 gap-y-10 py-16 md:grid-cols-[1.4fr_1fr] md:items-end">
              <div>
                <p className="text-[13px] text-muted">
                  {site.industry} · {site.city}{site.sample && " · Sample: fictional business"}
                </p>
                <h1 className="mt-3 text-[28px] font-semibold leading-tight">
                  {site.business} rebuilt its website. <span className="text-muted">Here's what changed.</span>
                </h1>
                <p className="mt-3 text-muted">Old and new site captured at go-live on {formatDate(site.capturedAt)}</p>
                <div className="mt-7">
                  <Button asChild style={{ background: brand.accent }} className="hover:opacity-90">
                    <a href={site.liveUrl} target="_blank" rel="noreferrer">Visit the live site<ArrowUpRight /></a>
                  </Button>
                </div>
              </div>
              <div className="space-y-7">
                <ScoreDial label="Google search" before={site.before.google} after={site.after.google} accent={brand.accent} />
                <ScoreDial label="AI search" before={site.before.ai} after={site.after.ai} accent={brand.accent} />
              </div>
            </section>

            <BeforeAfter before={site.oldHtml} after={site.newHtml} business={site.business} />
            <p className="mt-3 text-[13px] text-muted">Drag to compare. Left: {site.previousUrl}. Right: {site.liveUrl.replace("https://", "")}</p>

            {/* Categories */}
            <section className="mt-20">
              <div className="mb-5 flex items-end justify-between">
                <div>
                  <h2 className="text-[18px] font-semibold">Score by category</h2>
                  <p className="mt-1 text-[13px] text-muted">{checks} checks run on both versions. Click a row for the details.</p>
                </div>
                <div className="hidden items-center gap-4 text-[13px] text-muted sm:flex">
                  <span className="flex items-center gap-1.5"><span className="h-1 w-4 rounded-full bg-[#cfcdc6]" />Old</span>
                  <span className="flex items-center gap-1.5"><span className="h-1 w-4 rounded-full" style={{ background: brand.accent }} />New</span>
                </div>
              </div>
              <CategoryDeltas before={site.before} after={site.after} accent={brand.accent} />
            </section>

            {/* CTA */}
            <section className="mt-20 flex flex-col items-start justify-between gap-5 rounded-lg border border-line p-7 md:flex-row md:items-center">
              <div>
                <h3 className="text-[18px] font-semibold">Is your website holding you back too?</h3>
                <p className="mt-1 text-muted">{brand.whiteLabel ? `${brand.name} customers can get a rebuilt site, ready for Google and AI search.` : "Get a free audit of your current site, then see it rebuilt."}</p>
              </div>
              <Button variant="outline">{brand.whiteLabel ? "Talk to our team" : "Audit my website"}<ArrowUpRight /></Button>
            </section>
          </main>
        )}

        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-[1100px] flex-wrap justify-between gap-2 px-6 py-6 text-[13px] text-faint">
            <span>{brand.credit}. Scores from an automated audit run at go-live.</span>
            <span>Unofficial demo built from public information.</span>
          </div>
        </footer>
      </div>

      <AnimatePresence>
        {inspect && (
          <motion.aside
            initial={{ x: 24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 24, opacity: 0 }} transition={{ duration: 0.18, ease: "easeOut" }}
            className="fixed bottom-4 right-4 top-[64px] z-40 w-[min(440px,calc(100vw-2rem))] overflow-y-auto rounded-lg border border-line bg-white p-5 shadow-[0_8px_24px_rgba(27,27,25,.08)]"
          >
            <div className="mb-4">
              <div className="font-semibold">What crawlers get</div>
              <p className="mt-1 text-[13px] text-muted">These tags are in this page's &lt;head&gt; right now. Flip “Publish” and watch robots change.</p>
            </div>
            <HeadInspector />
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}

function OwnerBar({ site, brand, inspect, setInspect }: { site: ResultSite; brand: Brand; inspect: boolean; setInspect: (v: boolean) => void }) {
  const { setOptIn, setPartnerReuse } = useStore();
  const nav = useNavigate();
  return (
    <div className="sticky top-0 z-50 border-b border-line bg-subtle">
      <div className="mx-auto flex min-h-[48px] max-w-[1100px] flex-wrap items-center gap-x-5 gap-y-2 px-6 py-2 text-[13px]">
        <Link to="/" className="flex items-center gap-1.5 font-medium hover:underline"><ArrowLeft className="size-3.5" />Console</Link>
        <span className="hidden text-muted lg:inline">Owner preview only</span>
        <div className="ml-auto flex flex-wrap items-center gap-x-5 gap-y-2">
          <label className="flex items-center gap-2 font-medium">
            <Switch checked={site.consent.optIn} onCheckedChange={(v) => setOptIn(site.slug, v)} aria-label="Publish results page" />
            Publish
          </label>
          <label className={cn("flex items-center gap-2 font-medium", !site.consent.optIn && "text-faint")}>
            <Switch checked={site.consent.partnerReuse} disabled={!site.consent.optIn} onCheckedChange={(v) => setPartnerReuse(site.slug, v)} aria-label="Allow partner reuse" />
            Partner reuse
          </label>
          <div className="flex rounded-md border border-line bg-white p-0.5">
            {[SOSEI, PARTNERS.harbor].map((b) => (
              <button
                key={b.id}
                onClick={() => nav(`${b.basePath}/${site.slug}`)}
                className={cn("rounded px-2.5 py-1 font-medium transition-colors", b.id === brand.id ? "bg-ink text-white" : "text-muted hover:text-ink")}
              >
                {b.whiteLabel ? `${b.name} (white-label)` : b.name}
              </button>
            ))}
          </div>
          <button onClick={() => setInspect(!inspect)} aria-pressed={inspect} className={cn("rounded-md border px-2.5 py-1 font-medium transition-colors", inspect ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-faint")}>
            Head tags
          </button>
          <Dialog>
            <DialogTrigger asChild>
              <button className="rounded-md border border-line bg-white px-2.5 py-1 font-medium transition-colors hover:border-faint">Share preview</button>
            </DialogTrigger>
            <DialogContent title="Link preview" description="Generated from this page's scores. The same image is used as og:image." className="w-[min(96vw,720px)]">
              <SharePanel site={site} brand={brand} />
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}

function StatusBanner({ pub, brand, blocked }: { pub: boolean; brand: Brand; blocked: boolean }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={String(pub)}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
        className="border-b border-line bg-white py-2 text-[13px]"
      >
        <div className="mx-auto flex max-w-[1100px] items-center gap-2 px-6">
        <span className={cn("size-1.5 shrink-0 rounded-full", pub ? "bg-ok" : "bg-warn")} />
        <span>
        {pub
          ? `Published: indexable, listed on ${brand.basePath}, shareable.`
          : blocked
            ? "Hidden from this partner: noindex, nofollow."
            : `Private preview: robots noindex, nofollow, not listed on ${brand.basePath}. Only the owner can see this.`}
        </span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
