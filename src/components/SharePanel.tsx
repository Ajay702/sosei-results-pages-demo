import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download } from "lucide-react";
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
      <div role="alert" className="rounded-lg border border-line p-4 text-[13px] text-bad">Could not render the card: {err}</div>
    );

  return (
    <Tabs defaultValue="card">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-line">
        <TabsList>
          <TabsTrigger value="card">OG card</TabsTrigger>
          <TabsTrigger value="linkedin">LinkedIn</TabsTrigger>
          <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
        </TabsList>
        <Button variant="outline" size="sm" className="mb-2" disabled={!img} asChild={!!img}>
          {img ? <a href={img} download={`${site.slug}-og.png`}><Download />Download PNG</a> : <span><Download />Download PNG</span>}
        </Button>
      </div>

      <TabsContent value="card">
        <Frame img={img} className="rounded-lg border border-line" />
        <p className="mt-3 text-[13px] text-muted">1200×630, served at <code className="font-mono">{url}/opengraph-image.png</code></p>
      </TabsContent>

      <TabsContent value="linkedin">
        <div className="mx-auto max-w-[520px] overflow-hidden rounded-lg border border-line bg-white">
          <div className="p-4">
            <div className="font-medium">{site.business}</div>
            <div className="text-[13px] text-muted">{site.industry} · {site.city} · 1h</div>
            <p className="mt-3">Our new website has been live for a few weeks. Here are the before and after numbers.</p>
          </div>
          <Frame img={img} className="border-y border-line" />
          <div className="px-4 py-3">
            <div className="truncate font-medium">{title}</div>
            <div className="text-[13px] text-muted">{host}</div>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="whatsapp">
        <div className="mx-auto max-w-[420px]">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="ml-auto w-[88%] overflow-hidden rounded-lg border border-line bg-white">
            <Frame img={img} className="border-b border-line" />
            <div className="px-3 py-2.5">
              <div className="font-medium">{title}</div>
              <div className="line-clamp-2 text-[13px] text-muted">Google search {site.before.google}→{site.after.google}, AI search {site.before.ai}→{site.after.ai}, measured at go-live.</div>
              <div className="mt-2 break-all text-[13px] text-accent">{url}</div>
            </div>
          </motion.div>
          <div className="mt-1.5 text-right text-[13px] text-faint">Sent 10:42</div>
        </div>
      </TabsContent>
    </Tabs>
  );
}

function Frame({ img, className = "" }: { img: string | null; className?: string }) {
  return (
    <div className={`relative aspect-[1200/630] w-full overflow-hidden bg-subtle ${className}`}>
      {img ? (
        <motion.img initial={{ opacity: 0 }} animate={{ opacity: 1 }} src={img} alt="Open Graph preview card" className="h-full w-full object-cover" />
      ) : (
        <div className="skeleton flex h-full items-center justify-center text-[13px] text-muted">Rendering card…</div>
      )}
    </div>
  );
}
