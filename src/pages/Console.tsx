import { Link } from "react-router-dom";
import { ArrowRight, RotateCcw, Trash2 } from "lucide-react";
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
      <main className="mx-auto max-w-[1100px] px-6 pb-24 pt-14">
        <div className="max-w-[640px]">
          <h1 className="text-[28px] font-semibold leading-tight">Every rebuild already produces a before/after. Let customers publish it.</h1>
          <p className="mt-4 text-muted">
            One toggle turns a go-live capture into a <code className="font-mono text-[13px] text-ink">/results/&lt;slug&gt;</code> page with measured
            scores, a screenshot slider, JSON-LD and a share card. It stays <span className="font-medium text-ink">noindex</span> until the owner opts in.
          </p>
        </div>

        {/* Today vs with results pages */}
        <div className="mt-14 grid gap-x-16 gap-y-12 md:grid-cols-2">
          <section>
            <span className="block font-semibold">Today, on the public site</span>
            <dl className="mt-4 border-t border-line">
              {[
                ["sosei.site/results", "HTTP 404"],
                ["Homepage 42 → 96", "“Illustrative example, not a customer result”"],
                ["/use-cases", "“Illustrative, not real client work.”"],
                ["/investors", "217 sites built, 47→95 average, but no names or links"],
              ].map(([a, b]) => (
                <div key={a} className="grid grid-cols-[150px_1fr] gap-4 border-b border-line py-2.5 text-[13px]">
                  <dt className="font-medium">{a}</dt>
                  <dd className="text-muted">{b}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[13px] text-faint">Checked on public pages, 5 Dec 2026.</p>
          </section>
          <section>
            <span className="block font-semibold">With opt-in results pages</span>
            <dl className="mt-4 border-t border-line">
              <Stat label="Live proof pages" value={String(live.length)} />
              <Stat label="Avg Google search" value={live.length ? `${avg("google", "before", live)} → ${avg("google", "after", live)}` : "–"} />
              <Stat label="Avg AI search" value={live.length ? `${avg("ai", "before", live)} → ${avg("ai", "after", live)}` : "–"} />
            </dl>
            <p className="mt-3 text-[13px] text-muted">
              Measured from the capture, not typed in. Each page carries Review and CreativeWork JSON-LD and an OG card for LinkedIn and WhatsApp. Hosting partners can reuse it, white-labelled.
            </p>
          </section>
        </div>

        {/* Captures */}
        <div className="mt-20 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold">Go-live captures</h2>
            <p className="mt-1 text-[13px] text-muted">Scores are computed live from each capture's old and new HTML.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={reset}><RotateCcw />Reset demo</Button>
            <ImportDialog />
          </div>
        </div>

        <Card className="mt-5 divide-y divide-line">
          {sites.map((s) => <CaptureRow key={s.slug} site={s} />)}
        </Card>

        <p className="mt-10 max-w-[720px] text-[13px] text-muted">
          Unofficial demo built from public information. The three sample businesses and their old/new sites are fictional and bundled with the demo; their scores are
          produced by this demo's audit, not by SOSEI. Use "Import a capture" to build a page from a real rebuild.
        </p>
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between border-b border-line py-2.5 text-[13px]">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  );
}

function CaptureRow({ site }: { site: ResultSite }) {
  const { setOptIn, setPartnerReuse, removeCapture } = useStore();
  const { optIn, partnerReuse } = site.consent;
  return (
    <div className="grid items-center gap-x-8 gap-y-5 p-5 lg:grid-cols-[200px_1fr_auto]">
      <div className="grid grid-cols-2 gap-2">
        <div className="overflow-hidden rounded border border-line"><SitePreview html={site.oldHtml} title="old" height={800} /></div>
        <div className="overflow-hidden rounded border border-line"><SitePreview html={site.newHtml} title="new" height={800} /></div>
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-semibold">{site.business}</span>
          <span className="text-[13px] text-faint">{site.sample ? "Sample" : "Imported"}</span>
          {optIn ? <Badge variant="green">Public · indexed</Badge> : <Badge variant="amber">Private · noindex</Badge>}
        </div>
        <div className="mt-0.5 text-[13px] text-muted">{site.industry} · {site.city} · captured {formatDate(site.capturedAt)}</div>
        <div className="mt-3 flex flex-wrap gap-x-8 gap-y-1 text-[13px]">
          <Delta label="Google search" b={site.before.google} a={site.after.google} />
          <Delta label="AI search" b={site.before.ai} a={site.after.ai} />
        </div>
      </div>
      <div className="flex flex-col gap-4 lg:items-end">
        <div className="flex items-center gap-5">
          <label className="flex items-center gap-2 text-[13px] font-medium">
            <Switch checked={optIn} onCheckedChange={(v) => setOptIn(site.slug, v)} aria-label="Publish results page" />Publish
          </label>
          <label className={`flex items-center gap-2 text-[13px] font-medium ${optIn ? "" : "text-faint"}`}>
            <Switch checked={partnerReuse} disabled={!optIn} onCheckedChange={(v) => setPartnerReuse(site.slug, v)} aria-label="Allow partner reuse" />Partner reuse
          </label>
        </div>
        <div className="flex items-center gap-2">
          {!site.sample && (
            <Button variant="ghost" size="icon" aria-label="Remove capture" onClick={() => removeCapture(site.slug)}><Trash2 /></Button>
          )}
          <Dialog>
            <DialogTrigger asChild><Button variant="outline" size="sm">Share card</Button></DialogTrigger>
            <DialogContent title="Link preview" description="What people see when the owner shares their results page." className="w-[min(96vw,720px)]">
              <SharePanel site={site} brand={SOSEI} />
            </DialogContent>
          </Dialog>
          <Button asChild size="sm"><Link to={`/results/${site.slug}`}>Open page<ArrowRight /></Link></Button>
        </div>
      </div>
    </div>
  );
}

function Delta({ label, b, a }: { label: string; b: number; a: number }) {
  return (
    <span className="inline-flex items-baseline gap-1.5">
      <span className="text-muted">{label}</span>
      <span className="tabular-nums text-faint">{b}</span>
      <span className="text-faint">→</span>
      <span className="font-semibold tabular-nums">{a}</span>
      <span className="tabular-nums text-muted">+{a - b}</span>
    </span>
  );
}
