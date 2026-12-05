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
      document.fonts.load('600 64px "IBM Plex Sans"'),
      document.fonts.load('500 26px "IBM Plex Sans"'),
      document.fonts.load('400 28px "IBM Plex Sans"'),
    ]);
  } catch { /* falls back to system font */ }
  const F = '"IBM Plex Sans", system-ui, sans-serif';
  const MUTED = "#6c6b66", LINE = "#e4e3de", OLD = "#cfcdc6";
  const L = 72, R = W - 72;

  // flat background with a hairline frame
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, H);
  g.strokeStyle = LINE; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2);

  // brand line
  g.font = `500 24px ${F}`; g.fillStyle = MUTED;
  g.fillText(`${brand.name} · ${brand.tagline}`, L, 92);

  // title
  g.fillStyle = brand.ink; g.font = `600 64px ${F}`;
  const lines = wrap(g, site.business, L, 190, 640, 72, 2);
  g.font = `400 28px ${F}`; g.fillStyle = MUTED;
  g.fillText(`${site.industry} · ${site.city} · live since ${new Date(site.capturedAt).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}`, L, 190 + (lines - 1) * 72 + 56);

  // score rows, separated by hairlines
  const rows: [string, number, number][] = [
    ["Google search", site.before.google, site.after.google],
    ["AI search", site.before.ai, site.after.ai],
  ];
  const rowW = 620;
  rows.forEach(([label, b, a], i) => {
    const y = 380 + i * 72;
    g.fillStyle = LINE; g.fillRect(L, y, rowW, 2);
    g.fillStyle = brand.ink; g.font = `400 28px ${F}`; g.fillText(label, L, y + 46);
    g.textAlign = "right";
    g.font = `600 28px ${F}`; g.fillText(String(a), L + rowW - 110, y + 46);
    g.font = `400 28px ${F}`; g.fillStyle = MUTED;
    g.fillText(`${b}  →`, L + rowW - 170, y + 46);
    g.fillText(`+${a - b}`, L + rowW, y + 46);
    g.textAlign = "left";
  });
  g.fillStyle = LINE; g.fillRect(L, 380 + rows.length * 72, rowW, 2);

  // overall score: one number and two bars
  const bx = 800, bw = R - bx;
  g.fillStyle = MUTED; g.font = `400 28px ${F}`; g.fillText("Overall score", bx, 244);
  g.fillStyle = brand.ink; g.font = `600 140px ${F}`; g.fillText(String(site.after.overall), bx - 6, 386);
  g.fillStyle = MUTED; g.font = `400 28px ${F}`; g.fillText(`was ${site.before.overall}`, bx, 436);
  g.fillStyle = "#f3f2ee"; g.fillRect(bx, 470, bw, 10); g.fillRect(bx, 494, bw, 10);
  g.fillStyle = OLD; g.fillRect(bx, 470, (bw * site.before.overall) / 100, 10);
  g.fillStyle = brand.accent; g.fillRect(bx, 494, (bw * site.after.overall) / 100, 10);

  // footer
  g.font = `400 22px ${F}`; g.fillStyle = MUTED;
  g.fillText(`${brand.origin.replace("https://", "")}${brand.basePath}/${site.slug}`, L, 578);
  g.textAlign = "right"; g.fillText(brand.credit, R, 578); g.textAlign = "left";

  return c.toDataURL("image/png");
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
