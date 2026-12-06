/**
 * Shared SEO metadata & Schema.org helpers used across both Server Components
 * and Client View components so all 7 SEO Settings fields take live effect.
 */

const SITE_URL = "https://maximtrip.in";
const DEFAULT_OG_IMAGE = "/images/hero/hero-dal-lake.jpg";

export function normalizeRobots(robotsValue) {
  const raw = String(robotsValue || "Index, Follow").trim().toLowerCase();
  const index = !raw.includes("noindex");
  const follow = !raw.includes("nofollow");
  return {
    index,
    follow,
    content: `${index ? "index" : "noindex"}, ${follow ? "follow" : "nofollow"}`,
  };
}

export function combineKeywords(focusKeyword = "", secondaryKeywords = "") {
  const seen = new Set();
  const list = [];
  for (const part of `${focusKeyword || ""}, ${secondaryKeywords || ""}`.split(",")) {
    const clean = part.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      list.push(clean);
    }
  }
  return list.join(", ");
}

export function resolveCanonicalUrl(canonicalUrl, fallbackPath = "/") {
  const trimmed = String(canonicalUrl || "").trim();
  if (trimmed) {
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      return trimmed;
    }
    return `${SITE_URL}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
  }
  const cleanPath = fallbackPath.startsWith("/") ? fallbackPath : `/${fallbackPath}`;
  return `${SITE_URL}${cleanPath === "/" ? "" : cleanPath}`;
}

export function resolveAbsoluteAssetUrl(assetPath) {
  const raw = String(assetPath || DEFAULT_OG_IMAGE).trim() || DEFAULT_OG_IMAGE;
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  return `${SITE_URL}${raw.startsWith("/") ? "" : "/"}${raw}`;
}

export function buildSchemaJsonLd({
  schemaMarkup = "WebPage",
  title,
  description,
  canonicalUrl,
  image,
}) {
  const schemaType = String(schemaMarkup || "WebPage").trim() || "WebPage";
  const resolvedUrl = resolveCanonicalUrl(canonicalUrl, "/");
  const resolvedImage = resolveAbsoluteAssetUrl(image);

  const base = {
    "@context": "https://schema.org",
    "@type": schemaType,
    name: title,
    description,
    url: resolvedUrl,
    image: resolvedImage,
  };

  if (schemaType === "BlogPosting") {
    return {
      ...base,
      headline: title,
      publisher: {
        "@type": "Organization",
        name: "Maximtrip",
        url: SITE_URL,
      },
    };
  }

  if (schemaType === "TravelAgency") {
    return {
      ...base,
      telephone: "+91-9622289696",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Srinagar",
        addressRegion: "Jammu & Kashmir",
        addressCountry: "IN",
      },
    };
  }

  return base;
}

function upsertMetaTag(attrName, attrValue, content) {
  if (typeof document === "undefined" || !content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLinkTag(relValue, href) {
  if (typeof document === "undefined" || !href) return;
  let el = document.head.querySelector(`link[rel="${relValue}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", relValue);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function applyClientSeo({
  metaTitle,
  metaDescription,
  focusKeyword,
  secondaryKeywords,
  canonicalUrl,
  robots,
  schemaMarkup,
  image,
  fallbackTitle,
  fallbackDescription,
  fallbackPath = "/",
}) {
  if (typeof document === "undefined") return;

  const title = String(metaTitle || fallbackTitle || "Maximtrip").trim();
  const fullTitle = title.toLowerCase().includes("maximtrip") ? title : `${title} | Maximtrip`;
  document.title = fullTitle;

  const description = String(
    metaDescription ||
      fallbackDescription ||
      "Explore handcrafted Kashmir holiday packages, Dal Lake houseboats, Gulmarg Gondola tours, and valley trips with Maximtrip."
  ).trim();

  const keywords = combineKeywords(focusKeyword, secondaryKeywords);
  const resolvedCanonical = resolveCanonicalUrl(canonicalUrl, fallbackPath);
  const robotsParsed = normalizeRobots(robots);

  upsertMetaTag("name", "description", description);
  if (keywords) upsertMetaTag("name", "keywords", keywords);
  upsertMetaTag("name", "robots", robotsParsed.content);
  upsertLinkTag("canonical", resolvedCanonical);

  upsertMetaTag("property", "og:title", fullTitle);
  upsertMetaTag("property", "og:description", description);
  upsertMetaTag("property", "og:url", resolvedCanonical);
  upsertMetaTag("property", "og:image", resolveAbsoluteAssetUrl(image));
  upsertMetaTag("property", "og:type", schemaMarkup === "BlogPosting" ? "article" : "website");

  const jsonLd = buildSchemaJsonLd({
    schemaMarkup,
    title: fullTitle,
    description,
    canonicalUrl: resolvedCanonical,
    image,
  });

  let scriptEl = document.head.querySelector("#mt-seo-jsonld");
  if (!scriptEl) {
    scriptEl = document.createElement("script");
    scriptEl.id = "mt-seo-jsonld";
    scriptEl.type = "application/ld+json";
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(jsonLd);
}
