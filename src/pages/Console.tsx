import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Bot, EyeOff, Globe2, Handshake, Info, RotateCcw, Search, Share2, ShieldCheck, Trash2, XCircle } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { ImportDialog } from "@/components/ImportDialog";
import { SharePanel } from "@/components/SharePanel";
import { SitePreview } from "@/components/SitePreview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { SOSEI } from "@/lib/brands";
import { useStore, type ResultSite } from "@/lib/store";
import { formatDate } from "@/lib/utils";

export default function Console() {
  const { sites, reset } = useStore();
  const live = sites.filter((s) => s.consent.optIn);
  const avg = (k: "google" | "ai", w: "before" | "after", arr: ResultSite[]) =>
    arr.length ? Math.round(arr.reduce((s, x) => s + x[w][k], 0) / arr.length) : 0;

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-6 pb-24 pt-10">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
          <Badge variant="indigo" className="mb-4">Go-live capture → public proof</Badge>
          <h1 className="text-[34px] font-semibold leading-tight tracking-tight">Every rebuild already produces a before/after. Let customers publish it.</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            One toggle turns a go-live capture into a <code className="rounded bg-slate-100 px-1 font-mono text-[13px]">/results/&lt;slug&gt;</code> page with measured
            scores, a screenshot slider, JSON-LD and a share card. It stays <b className="font-medium text-ink">noindex</b> until the owner opts in.
          </p>
        </motion.div>

        {/* Today vs with results pages */}
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400">Today, on the public site</span>
              <Badge variant="red">No customer proof</Badge>
            </div>
            <ul className="space-y-3 text-sm">
              {[
                ["sosei.site/results", "HTTP 404"],
                ["Homepage 42 → 96", "“Illustrative example, not a customer result”"],
                ["/use-cases", "“Illustrative, not real client work.”"],
                ["/investors", "217 sites built, 47→95 average, but no names or links"],
              ].map(([a, b]) => (
                <li key={a} className="flex items-start gap-3">
                  <XCircle className="mt-0.5 size-4 shrink-0 text-rose-400" />
                  <span><span className="font-medium">{a}</span><span className="text-muted"> · {b}</span></span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[11px] text-slate-400">Checked on public pages, 5 Dec 2026.</p>
          </Card>
          <Card className="relative overflow-hidden p-6">
            <div className="grid-bg absolute inset-0 opacity-60" />
            <div className="relative">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-400">With opt-in results pages</span>
                <Badge variant="green">{live.length} published</Badge>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Stat label="Live proof pages" value={String(live.length)} />
                <Stat label="Avg Google search" value={live.length ? `${avg("google", "before", live)}→${avg("google", "after", live)}` : "–"} />
                <Stat label="Avg AI search" value={live.length ? `${avg("ai", "before", live)}→${avg("ai", "after", live)}` : "–"} />
              </div>
              <ul className="mt-5 space-y-2 text-[13px] text-slate-600">
                <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-emerald-500" />Measured from the capture, not typed in</li>
                <li className="flex items-center gap-2"><Share2 className="size-4 text-emerald-500" />Review + CreativeWork JSON-LD, OG card for LinkedIn/WhatsApp</li>
                <li className="flex items-center gap-2"><Handshake className="size-4 text-emerald-500" />Reusable by hosting partners, white-labelled</li>
              </ul>
            </div>
          </Card>
        </div>

        {/* Captures */}
        <div className="mt-14 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Go-live captures</h2>
            <p className="text-sm text-muted">Scores are computed live from each capture's old and new HTML.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={reset}><RotateCcw />Reset demo</Button>
            <ImportDialog />
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {sites.map((s, i) => <CaptureRow key={s.slug} site={s} index={i} />)}
        </div>

        <div className="mt-10 flex items-start gap-2 rounded-xl border border-line bg-white p-4 text-[13px] text-muted">
          <Info className="mt-0.5 size-4 shrink-0" />
          Unofficial demo built from public information. The three sample businesses and their old/new sites are fictional and bundled with the demo; their scores are
          produced by this demo's audit, not by SOSEI. Use "Import a capture" to build a page from a real rebuild.
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-3">
      <div className="text-xl font-semibold tabular-nums tracking-tight">{value}</div>
      <div className="mt-0.5 text-[11px] text-muted">{label}</div>
    </div>
  );
}

function CaptureRow({ site, index }: { site: ResultSite; index: number }) {
  const { setOptIn, setPartnerReuse, removeCapture } = useStore();
  const { optIn, partnerReuse } = site.consent;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }}>
      <Card className="grid items-center gap-5 p-4 lg:grid-cols-[260px_1fr_auto]">
        <div className="grid grid-cols-2 gap-1.5">
          <div className="overflow-hidden rounded-lg ring-1 ring-line"><SitePreview html={site.oldHtml} title="old" height={800} /></div>
          <div className="overflow-hidden rounded-lg ring-1 ring-line"><SitePreview html={site.newHtml} title="new" height={800} /></div>
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{site.business}</span>
            {site.sample ? <Badge variant="outline">Sample</Badge> : <Badge variant="indigo">Imported</Badge>}
            {optIn ? <Badge variant="green"><Globe2 />Public · indexed</Badge> : <Badge variant="amber"><EyeOff />Private · noindex</Badge>}
          </div>
          <div className="mt-0.5 text-[13px] text-muted">{site.industry} · {site.city} · captured {formatDate(site.capturedAt)}</div>
          <div className="mt-3 flex flex-wrap gap-5 text-sm">
            <Delta icon={<Search className="size-3.5" />} label="Google search" b={site.before.google} a={site.after.google} />
            <Delta icon={<Bot className="size-3.5" />} label="AI search" b={site.before.ai} a={site.after.ai} />
          </div>
        </div>
        <div className="flex flex-col gap-3 lg:items-end">
          <div className="flex items-center gap-5">
            <label className="flex items-center gap-2 text-[13px] font-medium">
              <Switch checked={optIn} onCheckedChange={(v) => setOptIn(site.slug, v)} aria-label="Publish results page" />Publish
            </label>
            <label className={`flex items-center gap-2 text-[13px] font-medium ${optIn ? "" : "text-slate-400"}`}>
              <Switch checked={partnerReuse} disabled={!optIn} onCheckedChange={(v) => setPartnerReuse(site.slug, v)} aria-label="Allow partner reuse" />Partner reuse
            </label>
          </div>
          <div className="flex items-center gap-2">
            {!site.sample && (
              <Button variant="ghost" size="icon" aria-label="Remove capture" onClick={() => removeCapture(site.slug)}><Trash2 /></Button>
            )}
            <Dialog>
              <DialogTrigger asChild><Button variant="outline" size="sm"><Share2 />Share card</Button></DialogTrigger>
              <DialogContent title="Link preview" description="What people see when the owner shares their results page." className="w-[min(96vw,760px)]">
                <SharePanel site={site} brand={SOSEI} />
              </DialogContent>
            </Dialog>
            <Button asChild size="sm"><Link to={`/results/${site.slug}`}>Open page<ArrowRight /></Link></Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

function Delta({ icon, label, b, a }: { icon: ReactNode; label: string; b: number; a: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="text-slate-400">{icon}</span>
      <span className="text-muted">{label}</span>
      <span className="tabular-nums text-slate-400">{b}</span>
      <ArrowRight className="size-3 text-slate-300" />
      <span className="font-semibold tabular-nums">{a}</span>
      <span className="rounded-full bg-emerald-50 px-1.5 text-xs font-medium text-emerald-700 tabular-nums">+{a - b}</span>
    </span>
  );
}
