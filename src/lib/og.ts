import type { Brand } from "./brands";
import type { ResultSite } from "./store";

/**
 * Renders the 1200x630 Open Graph card on a canvas. Production would do the same
 * layout server-side with next/og (Satori) at /results/[slug]/opengraph-image.
 */
export async function renderOgCard(site: ResultSite, brand: Brand): Promise<string> {
  const W = 1200, H = 630;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  if (!g) throw new Error("Canvas is not available in this browser");
  try {
    await Promise.all([
      document.fonts.load('600 64px "Inter Variable"'),
      document.fonts.load('400 28px "Inter Variable"'),
    ]);
  } catch { /* falls back to system font */ }
  const F = '"Inter Variable", Inter, system-ui, sans-serif';

  // background
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, H);
  const grad = g.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, brand.accentSoft); grad.addColorStop(1, "#ffffff");
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  g.fillStyle = brand.accent; g.fillRect(0, 0, W, 10);

  // brand pill
  g.font = `600 22px ${F}`;
  const pill = `${brand.name} · ${brand.tagline}`;
  const pw = g.measureText(pill).width + 40;
  roundRect(g, 64, 56, pw, 44, 22); g.fillStyle = "#fff"; g.fill();
  g.strokeStyle = "rgba(15,23,42,.08)"; g.lineWidth = 2; g.stroke();
  g.fillStyle = brand.ink; g.fillText(pill, 84, 86);

  // title
  g.fillStyle = brand.ink; g.font = `650 64px ${F}`;
  const lines = wrap(g, site.business, 64, 190, 640, 72, 2);
  g.font = `400 28px ${F}`; g.fillStyle = "#475569";
  g.fillText(`${site.industry} · ${site.city} · live since ${new Date(site.capturedAt).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}`, 64, 190 + (lines - 1) * 72 + 58);

  // score rows
  const rows: [string, number, number][] = [
    ["Google search", site.before.google, site.after.google],
    ["AI search", site.before.ai, site.after.ai],
  ];
  rows.forEach(([label, b, a], i) => {
    const y = 388 + i * 86;
    roundRect(g, 64, y, 640, 76, 18); g.fillStyle = "#fff"; g.fill();
    g.strokeStyle = "rgba(15,23,42,.07)"; g.stroke();
    g.fillStyle = "#334155"; g.font = `500 26px ${F}`; g.fillText(label, 92, y + 48);
    g.font = `600 30px ${F}`; g.fillStyle = "#94a3b8"; g.fillText(String(b), 400, y + 49);
    g.fillStyle = "#94a3b8"; g.fillText("→", 452, y + 49);
    g.fillStyle = brand.ink; g.fillText(String(a), 502, y + 49);
    const d = `+${a - b}`;
    g.font = `600 22px ${F}`;
    const dw = g.measureText(d).width + 28;
    roundRect(g, 676 - dw, y + 20, dw, 36, 18); g.fillStyle = "#dcfce7"; g.fill();
    g.fillStyle = "#15803d"; g.fillText(d, 690 - dw, y + 46);
  });

  // big dial
  const cx = 960, cy = 330, r = 150;
  g.lineCap = "round";
  g.lineWidth = 26; g.strokeStyle = "rgba(15,23,42,.06)";
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "#cbd5e1";
  g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * site.before.overall) / 100); g.stroke();
  g.lineWidth = 14; g.strokeStyle = brand.accent;
  g.beginPath(); g.arc(cx, cy, r - 34, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * site.after.overall) / 100); g.stroke();
  g.textAlign = "center";
  g.fillStyle = brand.ink; g.font = `700 92px ${F}`; g.fillText(String(site.after.overall), cx, cy + 22);
  g.font = `500 22px ${F}`; g.fillStyle = "#64748b"; g.fillText(`overall · was ${site.before.overall}`, cx, cy + 62);
  g.textAlign = "left";

  // footer
  g.font = `500 22px ${F}`; g.fillStyle = "#64748b";
  g.fillText(`${brand.origin.replace("https://", "")}${brand.basePath}/${site.slug}`, 64, 590);
  g.textAlign = "right"; g.fillStyle = brand.ink; g.font = `600 22px ${F}`;
  g.fillText(brand.credit, W - 64, 590); g.textAlign = "left";

  return c.toDataURL("image/png");
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, maxLines: number): number {
  const words = text.split(" ");
  let line = "", lines = 0;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > maxW && line) {
      g.fillText(line, x, y + lines * lh);
      line = w; lines++;
      if (lines >= maxLines) return lines;
    } else line = test;
  }
  g.fillText(line, x, y + lines * lh);
  return lines + 1;
}
