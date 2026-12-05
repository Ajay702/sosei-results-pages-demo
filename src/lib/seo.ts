import type { Brand } from "./brands";
import type { HeadSpec } from "./head";
import type { ResultSite } from "./store";

export const resultUrl = (brand: Brand, slug: string) => `${brand.origin}${brand.basePath}/${slug}`;

export function isPublic(site: ResultSite, brand: Brand) {
  return site.consent.optIn && (!brand.whiteLabel || site.consent.partnerReuse);
}

export function buildJsonLd(site: ResultSite, brand: Brand) {
  const url = resultUrl(brand, site.slug);
  const publisher = { "@type": "Organization", name: brand.name, url: brand.origin };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#case-study`,
        name: `${site.business}: website rebuild results`,
        headline: `${site.business} went from ${site.before.google} to ${site.after.google} on Google search readiness`,
        url,
        datePublished: site.consent.optedInAt ?? site.capturedAt,
        dateCreated: site.capturedAt,
        genre: "Case study",
        publisher,
        about: { "@id": `${url}#business` },
        image: `${url}/opengraph-image.png`,
      },
      {
        "@type": "LocalBusiness",
        "@id": `${url}#business`,
        name: site.business,
        url: site.liveUrl,
        address: { "@type": "PostalAddress", addressLocality: site.city, addressCountry: "GB" },
        knowsAbout: site.industry,
      },
      {
        "@type": "Review",
        "@id": `${url}#audit`,
        name: "Search readiness audit after rebuild",
        itemReviewed: { "@type": "WebSite", name: site.business, url: site.liveUrl },
        author: publisher,
        reviewRating: { "@type": "Rating", ratingValue: site.after.overall, bestRating: 100, worstRating: 0 },
        reviewBody: `Measured at go-live on ${site.capturedAt.slice(0, 10)}. Google search ${site.before.google} → ${site.after.google}; AI search ${site.before.ai} → ${site.after.ai}.`,
      },
    ],
  };
}

export function buildHead(site: ResultSite, brand: Brand): HeadSpec {
  const url = resultUrl(brand, site.slug);
  const pub = isPublic(site, brand);
  const title = `${site.business}, ${site.city}: ${site.before.overall} → ${site.after.overall} search score | ${brand.name}`;
  const desc = `How ${site.business} (${site.industry.toLowerCase()}, ${site.city}) rebuilt its website: Google search ${site.before.google}→${site.after.google}, AI search ${site.before.ai}→${site.after.ai}, measured at go-live.`;
  return {
    title,
    canonical: url,
    jsonLd: buildJsonLd(site, brand),
    meta: [
      { name: "robots", content: pub ? "index, follow, max-image-preview:large" : "noindex, nofollow" },
      { name: "description", content: desc },
      { property: "og:type", content: "article" },
      { property: "og:title", content: `${site.business}: ${site.before.overall} → ${site.after.overall}` },
      { property: "og:description", content: desc },
      { property: "og:url", content: url },
      { property: "og:image", content: `${url}/opengraph-image.png` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
