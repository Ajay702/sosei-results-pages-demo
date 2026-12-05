import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, CalendarCheck2, Code2, EyeOff, FlaskConical, Globe2, Lock, MapPin, Share2 } from "lucide-react";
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

      <div className={cn("transition-[padding] duration-300", inspect && "xl:pr-[460px]")}>
        <StatusBanner pub={pub} brand={brand} blocked={blockedForPartner} />

        {/* Brand header */}
        <header className="border-b border-line">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
            <Link to={brand.basePath} className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-lg text-xs font-bold text-white" style={{ background: brand.accent }}>{brand.name[0]}</span>
              <span className="text-sm font-semibold tracking-tight">{brand.name}</span>
              <span className="text-sm text-slate-400">/ {brand.tagline}</span>
            </Link>
            <Link to={brand.basePath} className="text-[13px] font-medium text-slate-500 hover:text-ink">All results</Link>
          </div>
        </header>

        {blockedForPartner ? (
          <div className="mx-auto max-w-md px-6 py-28 text-center">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-slate-100"><Lock className="size-5 text-slate-500" /></div>
            <h1 className="text-xl font-semibold">Not shared with partners</h1>
            <p className="mt-2 text-sm text-muted">The owner of {site.business} hasn't allowed hosting partners to reuse this results page. Turn on “Partner reuse” in the owner bar to preview it.</p>
          </div>
        ) : (
          <main className="mx-auto max-w-5xl px-6 pb-20">
            {/* Hero */}
            <section className="grid gap-10 py-12 md:grid-cols-[1.2fr_1fr] md:items-center">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-medium">
                  <span className="rounded-full px-2.5 py-1" style={{ background: brand.accentSoft, color: brand.accent }}>{site.industry}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-slate-600"><MapPin className="size-3" />{site.city}</span>
                  {site.sample && <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-amber-800 ring-1 ring-amber-600/20"><FlaskConical className="size-3" />Sample: fictional business</span>}
                </div>
                <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight md:text-[44px]">
                  {site.business} rebuilt its website. <span className="text-slate-400">Here's what changed.</span>
                </h1>
                <p className="mt-4 flex items-center gap-2 text-sm text-muted">
                  <CalendarCheck2 className="size-4" /> Old and new site captured at go-live on {formatDate(site.capturedAt)}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Button asChild style={{ background: brand.accent }} className="text-white hover:opacity-90">
                    <a href={site.liveUrl} target="_blank" rel="noreferrer">Visit the live site<ArrowUpRight /></a>
                  </Button>
                </div>
              </motion.div>
              <div className="flex justify-center gap-6 rounded-3xl border border-line bg-slate-50/60 p-6">
                <ScoreDial label="Google search" before={site.before.google} after={site.after.google} accent={brand.accent} />
                <ScoreDial label="AI search" before={site.before.ai} after={site.after.ai} accent={brand.accent} />
              </div>
            </section>

            <BeforeAfter before={site.oldHtml} after={site.newHtml} business={site.business} accent={brand.accent} />
            <p className="mt-2 text-center text-xs text-slate-400">Drag to compare. Left: {site.previousUrl}. Right: {site.liveUrl.replace("https://", "")}</p>

            {/* Categories */}
            <section className="mt-14">
              <div className="mb-2 flex items-end justify-between">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">Score by category</h2>
                  <p className="text-sm text-muted">{checks} checks run on both versions. Click a row for the details.</p>
                </div>
                <div className="hidden items-center gap-4 text-xs text-slate-500 sm:flex">
                  <span className="flex items-center gap-1.5"><span className="h-1.5 w-4 rounded-full bg-slate-300" />Old</span>
                  <span className="flex items-center gap-1.5"><span className="h-1.5 w-4 rounded-full" style={{ background: brand.accent }} />New</span>
                </div>
              </div>
              <CategoryDeltas before={site.before} after={site.after} accent={brand.accent} />
            </section>

            {/* CTA */}
            <section className="mt-16 flex flex-col items-start justify-between gap-4 rounded-3xl p-8 md:flex-row md:items-center" style={{ background: brand.accentSoft }}>
              <div>
                <h3 className="text-lg font-semibold tracking-tight">Is your website holding you back too?</h3>
                <p className="text-sm text-slate-600">{brand.whiteLabel ? `${brand.name} customers can get a rebuilt site, ready for Google and AI search.` : "Get a free audit of your current site, then see it rebuilt."}</p>
              </div>
              <Button style={{ background: brand.ink }} className="text-white">{brand.whiteLabel ? "Talk to our team" : "Audit my website"}<ArrowUpRight /></Button>
            </section>
          </main>
        )}

        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-2 px-6 py-6 text-xs text-slate-400">
            <span>{brand.credit}. Scores from an automated audit run at go-live.</span>
            <span>Unofficial demo built from public information.</span>
          </div>
        </footer>
      </div>

      <AnimatePresence>
        {inspect && (
          <motion.aside
            initial={{ x: 480, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 480, opacity: 0 }} transition={{ type: "spring", damping: 30, stiffness: 260 }}
            className="fixed bottom-4 right-4 top-[68px] z-40 w-[min(440px,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-line bg-white p-4 shadow-2xl"
          >
            <div className="mb-3">
              <div className="text-sm font-semibold">What crawlers get</div>
              <p className="text-xs text-muted">These tags are in this page's &lt;head&gt; right now. Flip “Publish” and watch robots change.</p>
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
    <div className="sticky top-0 z-50 bg-slate-950 text-slate-200">
      <div className="mx-auto flex min-h-[52px] max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2 text-[13px]">
        <Link to="/" className="flex items-center gap-1.5 text-slate-400 hover:text-white"><ArrowLeft className="size-4" />Console</Link>
        <span className="hidden text-[11px] uppercase tracking-wider text-slate-500 md:inline">Owner preview · visitors don't see this bar</span>
        <div className="ml-auto flex flex-wrap items-center gap-x-5 gap-y-2">
          <label className="flex items-center gap-2 font-medium">
            <Switch checked={site.consent.optIn} onCheckedChange={(v) => setOptIn(site.slug, v)} aria-label="Publish results page" className="data-[state=unchecked]:bg-slate-700" />
            Publish
          </label>
          <label className={cn("flex items-center gap-2 font-medium", !site.consent.optIn && "text-slate-500")}>
            <Switch checked={site.consent.partnerReuse} disabled={!site.consent.optIn} onCheckedChange={(v) => setPartnerReuse(site.slug, v)} aria-label="Allow partner reuse" className="data-[state=unchecked]:bg-slate-700" />
            Partner reuse
          </label>
          <div className="flex rounded-lg bg-slate-800 p-0.5">
            {[SOSEI, PARTNERS.harbor].map((b) => (
              <button
                key={b.id}
                onClick={() => nav(`${b.basePath}/${site.slug}`)}
                className={cn("rounded-md px-2.5 py-1 text-xs font-medium transition-colors", b.id === brand.id ? "bg-white text-slate-900" : "text-slate-400 hover:text-white")}
              >
                {b.whiteLabel ? `${b.name} (white-label)` : b.name}
              </button>
            ))}
          </div>
          <button onClick={() => setInspect(!inspect)} className={cn("flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium", inspect ? "bg-indigo-500 text-white" : "text-slate-300 hover:bg-slate-800")}>
            <Code2 className="size-4" />Head tags
          </button>
          <Dialog>
            <DialogTrigger asChild>
              <button className="flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium text-slate-300 hover:bg-slate-800"><Share2 className="size-4" />Share preview</button>
            </DialogTrigger>
            <DialogContent title="Link preview" description="Generated from this page's scores. The same image is used as og:image." className="w-[min(96vw,760px)]">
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
        initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        className={cn("flex items-center justify-center gap-2 px-4 py-2 text-[13px] font-medium", pub ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900")}
      >
        {pub ? <Globe2 className="size-4" /> : <EyeOff className="size-4" />}
        {pub
          ? `Published: indexable, listed on ${brand.basePath}, shareable.`
          : blocked
            ? "Hidden from this partner: noindex, nofollow."
            : `Private preview: robots noindex, nofollow, not listed on ${brand.basePath}. Only the owner can see this.`}
      </motion.div>
    </AnimatePresence>
  );
}
