import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCheck, Download, Globe, Linkedin, Loader2, MessageCircle, ThumbsUp } from "lucide-react";
import type { Brand } from "@/lib/brands";
import { renderOgCard } from "@/lib/og";
import { resultUrl } from "@/lib/seo";
import type { ResultSite } from "@/lib/store";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

export function SharePanel({ site, brand }: { site: ResultSite; brand: Brand }) {
  const [img, setImg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    setImg(null);
    setErr(null);
    renderOgCard(site, brand).then((u) => live && setImg(u)).catch((e) => live && setErr(String(e?.message ?? e)));
    return () => { live = false; };
  }, [site, brand]);

  const url = resultUrl(brand, site.slug);
  const host = brand.origin.replace("https://", "");
  const title = `${site.business}: ${site.before.overall} → ${site.after.overall}`;

  if (err)
    return (
      <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        <AlertTriangle className="size-4" /> Could not render the card: {err}
      </div>
    );

  return (
    <Tabs defaultValue="card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <TabsList>
          <TabsTrigger value="card"><Globe />OG card</TabsTrigger>
          <TabsTrigger value="linkedin"><Linkedin />LinkedIn</TabsTrigger>
          <TabsTrigger value="whatsapp"><MessageCircle />WhatsApp</TabsTrigger>
        </TabsList>
        <Button variant="outline" size="sm" disabled={!img} asChild={!!img}>
          {img ? <a href={img} download={`${site.slug}-og.png`}><Download />Download PNG</a> : <span><Download />Download PNG</span>}
        </Button>
      </div>

      <TabsContent value="card">
        <Frame img={img} className="rounded-xl border border-line" />
        <p className="mt-3 text-xs text-muted">1200×630, served at <code className="font-mono">{url}/opengraph-image.png</code></p>
      </TabsContent>

      <TabsContent value="linkedin">
        <div className="mx-auto max-w-[520px] rounded-xl border border-line bg-white shadow-sm">
          <div className="flex items-center gap-3 p-4">
            <div className="flex size-10 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-600">{site.business[0]}</div>
            <div>
              <div className="text-sm font-semibold">{site.business}</div>
              <div className="text-xs text-slate-500">{site.industry} · {site.city} · 1h</div>
            </div>
          </div>
          <p className="px-4 pb-3 text-sm text-slate-800">Our new website has been live for a few weeks. Here are the before and after numbers 👇</p>
          <Frame img={img} />
          <div className="border-t border-line bg-slate-50 px-4 py-2.5">
            <div className="truncate text-sm font-semibold">{title}</div>
            <div className="text-xs text-slate-500">{host}</div>
          </div>
          <div className="flex gap-6 px-4 py-2.5 text-xs font-medium text-slate-500"><span className="flex items-center gap-1"><ThumbsUp className="size-3.5" />Like</span><span>Comment</span><span>Repost</span></div>
        </div>
      </TabsContent>

      <TabsContent value="whatsapp">
        <div className="mx-auto max-w-[420px] rounded-2xl bg-[#efeae2] p-4">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="ml-auto w-[88%] rounded-xl rounded-tr-sm bg-[#d9fdd3] p-1.5 shadow-sm">
            <div className="overflow-hidden rounded-lg bg-[#cfe9c7]">
              <Frame img={img} />
              <div className="px-2.5 py-2">
                <div className="text-[13px] font-semibold text-slate-900">{title}</div>
                <div className="line-clamp-2 text-xs text-slate-600">Google search {site.before.google}→{site.after.google}, AI search {site.before.ai}→{site.after.ai}, measured at go-live.</div>
                <div className="mt-0.5 text-[11px] text-slate-500">{host}</div>
              </div>
            </div>
            <div className="px-1.5 pt-1.5 text-[13px] text-[#0f6ad8] break-all">{url}</div>
            <div className="flex items-center justify-end gap-1 px-1 text-[10px] text-slate-500">10:42 <CheckCheck className="size-3.5 text-sky-500" /></div>
          </motion.div>
        </div>
      </TabsContent>
    </Tabs>
  );
}

function Frame({ img, className = "" }: { img: string | null; className?: string }) {
  return (
    <div className={`relative aspect-[1200/630] w-full overflow-hidden bg-slate-100 ${className}`}>
      {img ? (
        <motion.img initial={{ opacity: 0 }} animate={{ opacity: 1 }} src={img} alt="Open Graph preview card" className="h-full w-full object-cover" />
      ) : (
        <div className="skeleton flex h-full items-center justify-center text-xs text-slate-500"><Loader2 className="mr-2 size-4 animate-spin" />Rendering card…</div>
      )}
    </div>
  );
}
