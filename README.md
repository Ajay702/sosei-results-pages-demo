# SOSEI results pages (unofficial demo)

Opt-in `/results/<slug>` proof pages built from the before/after capture SOSEI already takes when a site goes live.
**Unofficial demo built from public information only. Not affiliated with or endorsed by SOSEI.**

## The problem
SOSEI has real traction but no public proof a prospect, investor or hosting partner can click:
- `sosei.site/results` returns 404, and the homepage scores (42→96) are labelled *"Illustrative example, not a customer result"*: https://sosei.site
- The use-cases page says *"Illustrative, not real client work."*: https://sosei.site/use-cases
- The investor page reports 217 sites built and a 47→95 average score, but names none: https://sosei.site/investors
- Since June 2026 the product captures *"the old and new sites side by side when a version goes live"*: https://sosei.site/whats-new

The raw material for proof already exists. It just stays private.

## What the demo shows
- **Console**: each go-live capture with measured Google/AI search scores, a **Publish** toggle and a **Partner reuse** toggle.
- **`/results/<slug>`**: a draggable old-vs-new slider (captured HTML rendered in a sandboxed iframe), score dials, a
  per-category breakdown with every check, the live link, industry and city.
- **Opt-in by default**: unpublished pages get `robots: noindex, nofollow` and stay off the index. Open **Head tags** and
  flip **Publish** to watch the real `<head>` change. JSON-LD has a `CreativeWork` (case study), a `LocalBusiness` and a `Review` (audit rating).
- **Share card**: a 1200×630 OG image rendered from the scores, previewed as a LinkedIn post and a WhatsApp message (PNG download).
- **`/results` index** filtered by industry, listing only opted-in pages.
- **White-label**: `/p/harbor/results/<slug>` shows the same page as a case study for a fictional hosting partner
  (own colours, credit and canonical). It only works if the owner allowed partner reuse.
- **Import a capture**: paste or upload any old and new HTML to build a page from a real rebuild. Everything stays in your browser.

Scores are not typed in. `src/lib/audit.ts` runs 23 deterministic checks (titles, headings, viewport, JSON-LD,
LocalBusiness, FAQ, NAP as text, OG tags…) on both HTML versions, grouped into Google-search and AI-search categories.

## Run it
```bash
npm install && npm run dev
```
Works offline with no keys. `npm run build` gives a static build. Consent state is kept in localStorage ("Reset demo" clears it).

## How it would plug into SOSEI
1. At go-live, store the audit JSON for both versions next to the existing capture (same shape as `AuditResult`).
2. Add a `results_consent { site_id, opt_in, opted_in_at, partner_reuse }` row and the two toggles on the project page.
3. Next.js `app/results/[slug]/page.tsx` renders this template. `generateMetadata()` returns the robots, OG and canonical tags
   that `src/lib/seo.ts` builds here. `opengraph-image.tsx` (next/og) draws the same layout as `src/lib/og.ts`.
4. The partner console reads `partner_reuse` and serves the page under the partner's domain and theme (`src/lib/brands.ts`).

## Honest limits
- The three businesses and their old/new sites are **fictional fixtures** bundled with the demo. Their scores come from
  this demo's audit, not from SOSEI's audit, which would replace it.
- Head tags are set on the client so they can be inspected live. In production they must be server-rendered for crawlers.
- Google ignores self-serving review stars, so the `Review` markup helps clarity and AI answers, not rich results.
- Screenshots are live renders of captured HTML. Relative assets (images, CSS) only load if the capture inlines them.

MIT licensed. See `LICENSE`.
