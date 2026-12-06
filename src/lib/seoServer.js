import {
  combineKeywords,
  normalizeRobots,
  resolveAbsoluteAssetUrl,
  resolveCanonicalUrl,
} from "./seo";

const SERVER_API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7000";

async function fetchBackendJson(path) {
  try {
    const res = await fetch(`${SERVER_API_BASE}${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export function buildNextMetadata({
  metaTitle,
  metaDescription,
  focusKeyword,
  secondaryKeywords,
  canonicalUrl,
  robots,
  image,
  fallbackTitle,
  fallbackDescription,
  fallbackPath = "/",
}) {
  const rawTitle = String(metaTitle || fallbackTitle || "Maximtrip").trim();
  const title = rawTitle.toLowerCase().includes("maximtrip")
    ? rawTitle
    : `${rawTitle} | Maximtrip`;
  const description = String(
    metaDescription ||
      fallbackDescription ||
      "Explore handcrafted Kashmir holiday packages, Dal Lake houseboats, Gulmarg Gondola tours, Pahalgam & Sonmarg trips with Maximtrip."
  ).trim();
  const keywords = combineKeywords(focusKeyword, secondaryKeywords);
  const canonical = resolveCanonicalUrl(canonicalUrl, fallbackPath);
  const robotsInfo = normalizeRobots(robots);
  const ogImage = resolveAbsoluteAssetUrl(image);

  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical },
    robots: {
      index: robotsInfo.index,
      follow: robotsInfo.follow,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [{ url: ogImage }],
    },
  };
}

export async function getGlobalSeoMetadata() {
  const res = await fetchBackendJson("/v1/api/get-settings");
  const s = res?.success ? res.data?.seo || {} : {};
  return buildNextMetadata({
    metaTitle: s.metaTitle,
    metaDescription: s.metaDescription,
    focusKeyword: s.focusKeyword,
    secondaryKeywords: s.metaKeywords,
    canonicalUrl: s.canonicalUrl,
    robots: s.robots,
    image: s.ogImage,
    fallbackTitle: "Maximtrip - Kashmir Holiday Packages & Customized Travel Plans",
    fallbackDescription:
      "Explore handcrafted Kashmir holiday packages, Dal Lake houseboats, Gulmarg Gondola tours, Pahalgam & Sonmarg trips with Maximtrip.",
    fallbackPath: "/",
  });
}

export async function getPackageSeoMetadata(slug) {
  const targetSlug = slug || "kashmir-holiday-package";
  const res = await fetchBackendJson(`/v1/api/get-packeges/${encodeURIComponent(targetSlug)}`);
  const d = res?.dataBySlug || res?.data || {};
  return buildNextMetadata({
    metaTitle: d.metaTitle || d.headline,
    metaDescription: d.metaDescription || d.shortDescription,
    focusKeyword: d.focusKeyword,
    secondaryKeywords: d.metaKeywords,
    canonicalUrl: d.canonicalUrl,
    robots: d.robots,
    image: d.featureImage || d.heroImage,
    fallbackTitle: "Kashmir Holiday Package | Maximtrip",
    fallbackDescription:
      "Explore handcrafted Kashmir holiday packages with hotels, cab transfers, and customized itineraries.",
    fallbackPath: `/Holiday_Packages/package?q=${targetSlug}`,
  });
}

export async function getDestinationSeoMetadata(slug) {
  const targetSlug = slug || "srinagar";
  const res = await fetchBackendJson(`/v1/api/get-destination/${encodeURIComponent(targetSlug)}`);
  const d = res?.data || res?.dataBySlug || {};
  return buildNextMetadata({
    metaTitle: d.metaTitle || d.title,
    metaDescription: d.metaDescription || d.shotDescription,
    focusKeyword: d.focusKeyword,
    secondaryKeywords: d.metaKeyword,
    canonicalUrl: d.canonicalUrl,
    robots: d.robots,
    image: d.image,
    fallbackTitle: "Top Kashmir Destinations | Maximtrip",
    fallbackDescription: "Explore top scenic destinations across Jammu and Kashmir with Maximtrip.",
    fallbackPath: `/Popular_Destinations/destination?q=${targetSlug}`,
  });
}

export async function getBlogSeoMetadata(slug) {
  const targetSlug = slug || "best-time-to-visit-jammu-and-kashmir";
  const res = await fetchBackendJson(`/v1/api/get-blog/${encodeURIComponent(targetSlug)}`);
  const d = res?.data || res?.dataBySlug || {};
  return buildNextMetadata({
    metaTitle: d.metaTitle || d.title,
    metaDescription: d.metaDescription || d.shotDescription,
    focusKeyword: d.focusKeyword,
    secondaryKeywords: d.metaKeyword,
    canonicalUrl: d.canonicalUrl,
    robots: d.robots,
    image: d.image,
    fallbackTitle: "Kashmir Travel Blog | Maximtrip",
    fallbackDescription:
      "Discover Kashmir travel tips, seasonal guides, itineraries, and sightseeing highlights.",
    fallbackPath: `/Travel_Blogs/travel?q=${targetSlug}`,
  });
}

export async function getCategorySeoMetadata(slug) {
  const targetSlug = slug || "kashmir-tour-packages";
  const res = await fetchBackendJson(`/v1/api/get-category/${encodeURIComponent(targetSlug)}`);
  const d = res?.dataBySlug || res?.data || {};
  return buildNextMetadata({
    metaTitle: d.metaTitle || d.categoryName,
    metaDescription: d.metaDiscription || d.headline,
    focusKeyword: d.focusKeyword,
    secondaryKeywords: d.metaKeywords,
    canonicalUrl: d.canonicalUrl,
    robots: d.robots,
    image: d.image,
    fallbackTitle: "Kashmir Holiday Packages | Maximtrip",
    fallbackDescription:
      "Browse customizable Kashmir holiday package categories curated by Maximtrip.",
    fallbackPath: `/Holiday_Category/category?q=${targetSlug}`,
  });
}

export async function getPageSeoMetadata(slug) {
  const targetSlug = slug || "about-us";
  const res = await fetchBackendJson(`/v1/api/get-Page/${encodeURIComponent(targetSlug)}`);
  const d = res?.data || res?.dataBySlug || {};
  return buildNextMetadata({
    metaTitle: d.metaTitle || d.title,
    metaDescription: d.metaDescription || d.shotDescription,
    focusKeyword: d.focusKeyword,
    secondaryKeywords: d.metaKeyword,
    canonicalUrl: d.canonicalUrl,
    robots: d.robots,
    image: d.image,
    fallbackTitle: "Maximtrip Travel Info",
    fallbackDescription: "Important information, policies, and travel guides from Maximtrip.",
    fallbackPath: `/Pages/page?q=${targetSlug}`,
  });
}
