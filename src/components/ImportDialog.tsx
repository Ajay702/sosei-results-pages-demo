import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, FileUp, Upload } from "lucide-react";
import { useStore } from "@/lib/store";
import { slugify } from "@/lib/utils";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog";
import { Input, Label, Textarea } from "./ui/input";

const INDUSTRIES = ["Hospitality", "Trades", "Health", "Retail", "Professional services", "Beauty", "Other"];

/** Lets you build a results page from your own capture: paste or upload the saved old + new HTML. */
export function ImportDialog() {
  const { addCapture, get } = useStore();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ business: "", industry: "Hospitality", city: "", liveUrl: "", oldHtml: "", newHtml: "" });
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  const readFile = (k: "oldHtml" | "newHtml") => async (file?: File) => {
    if (!file) return;
    if (file.size > 3_000_000) return setError("That file is over 3 MB. Save the page as 'HTML only'.");
    set(k)(await file.text());
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!f.business.trim() || !f.city.trim()) return setError("Business name and city are required.");
    for (const k of ["oldHtml", "newHtml"] as const)
      if (!/<(html|body|head|title)[\s>]/i.test(f[k])) return setError(`The ${k === "oldHtml" ? "old" : "new"} site doesn't look like an HTML document.`);
    let slug = slugify(`${f.business} ${f.city}`);
    if (get(slug)?.sample) slug += "-2";
    addCapture({
      slug, business: f.business.trim(), industry: f.industry, city: f.city.trim(),
      liveUrl: f.liveUrl.trim() || "https://example.com", previousUrl: "imported capture",
      capturedAt: new Date().toISOString(), oldHtml: f.oldHtml, newHtml: f.newHtml, sample: false,
    });
    setOpen(false);
    nav(`/results/${slug}`);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); setError(null); }}>
      <DialogTrigger asChild>
        <Button variant="outline"><Upload />Import a capture</Button>
      </DialogTrigger>
      <DialogContent title="Import a go-live capture" description="Paste or upload the saved HTML of the old and the rebuilt site. Both are audited in your browser; nothing is uploaded.">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label><Label>Business name</Label><Input value={f.business} onChange={(e) => set("business")(e.target.value)} placeholder="e.g. Rowan Joinery" /></label>
            <label><Label>City</Label><Input value={f.city} onChange={(e) => set("city")(e.target.value)} placeholder="e.g. Leeds" /></label>
            <label>
              <Label>Industry</Label>
              <select value={f.industry} onChange={(e) => set("industry")(e.target.value)} className="h-9 w-full rounded-lg border border-line bg-white px-3 text-sm">
                {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
              </select>
            </label>
            <label><Label hint="optional">Live URL</Label><Input value={f.liveUrl} onChange={(e) => set("liveUrl")(e.target.value)} placeholder="https://" /></label>
          </div>
          {(["oldHtml", "newHtml"] as const).map((k) => (
            <div key={k}>
              <Label hint={f[k] ? `${(f[k].length / 1024).toFixed(1)} KB` : undefined}>{k === "oldHtml" ? "Old site HTML" : "Rebuilt site HTML"}</Label>
              <Textarea aria-label={k} rows={4} value={f[k]} onChange={(e) => set(k)(e.target.value)} placeholder="<!doctype html>…" />
              <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 text-xs text-indigo-600 hover:underline">
                <FileUp className="size-3.5" />
                <input type="file" accept=".html,.htm,text/html" className="hidden" onChange={(e) => readFile(k)(e.target.files?.[0])} />
                Upload .html file
              </label>
            </div>
          ))}
          {error && <div className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"><AlertCircle className="size-4" />{error}</div>}
          <div className="flex justify-end gap-2 pt-1">
            <Button type="submit" variant="accent">Audit both & build page</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
