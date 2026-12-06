"use client";

import GoogleSearchPreview from "@/components/admin/GoogleSearchPreview";

const ROBOTS_OPTIONS = [
  "Index, Follow",
  "Noindex, Follow",
  "Index, Nofollow",
  "Noindex, Nofollow",
];

const SCHEMA_OPTIONS = [
  { value: "TouristDestination", label: "Tourist Destination (TouristDestination)" },
  { value: "TouristTrip", label: "Tourist Trip / Package (TouristTrip)" },
  { value: "BlogPosting", label: "Blog Article (BlogPosting)" },
  { value: "CollectionPage", label: "Category Collection (CollectionPage)" },
  { value: "WebPage", label: "Web Page (WebPage)" },
  { value: "TravelAgency", label: "Travel Agency (TravelAgency)" },
];

export default function SeoSettingsSection({
  title = "SEO Settings",
  metaTitle = "",
  metaDescription = "",
  focusKeyword = "",
  secondaryKeywords = "",
  canonicalUrl = "",
  robots = "Index, Follow",
  schemaMarkup = "TouristDestination",
  fallbackTitle = "",
  fallbackDescription = "",
  slug = "",
  section = "destinations",
  previewImage = "/images/kashmir/dal-lake-hero.png",
  onChange,
}) {
  const defaultCanonical = canonicalUrl || `https://maximtrip.in/${section}/${slug || "kashmir"}`;

  return (
    <div className="adm-seo-card">
      <div className="adm-seo-card-header">
        <span>{title}</span>
      </div>

      <div className="adm-seo-card-body">
        <div className="adm-seo-split">
          <div className="adm-seo-rows">
            <div className="adm-seo-field-row">
              <label className="adm-field-label">
                Meta Title <span className="req">*</span>
              </label>
              <input
                type="text"
                className="adm-input"
                value={metaTitle || ""}
                onChange={(e) => onChange("metaTitle", e.target.value)}
                placeholder={`${fallbackTitle || "Srinagar Travel Guide"} | Places to Visit & Tips`}
              />
            </div>

            <div className="adm-seo-field-row align-top">
              <label className="adm-field-label">
                Meta Description <span className="req">*</span>
              </label>
              <textarea
                rows={3}
                className="adm-textarea"
                value={metaDescription || ""}
                onChange={(e) => onChange("metaDescription", e.target.value)}
                placeholder="Explore Kashmir with our complete travel guide. Discover top places to visit, best time, stays & travel tips."
              />
            </div>

            <div className="adm-seo-field-row">
              <label className="adm-field-label">
                Focus Keyword <span className="req">*</span>
              </label>
              <input
                type="text"
                className="adm-input"
                value={focusKeyword || ""}
                onChange={(e) => onChange("focusKeyword", e.target.value)}
                placeholder="e.g. Srinagar travel guide"
              />
            </div>

            <div className="adm-seo-field-row">
              <label className="adm-field-label">Secondary Keywords</label>
              <input
                type="text"
                className="adm-input"
                value={secondaryKeywords || ""}
                onChange={(e) => onChange("secondaryKeywords", e.target.value)}
                placeholder="e.g. Srinagar tourism, places to visit in Srinagar, Kashmir trip"
              />
            </div>

            <div className="adm-seo-field-row">
              <label className="adm-field-label">Canonical URL</label>
              <input
                type="text"
                className="adm-input"
                value={canonicalUrl || ""}
                onChange={(e) => onChange("canonicalUrl", e.target.value)}
                placeholder={defaultCanonical}
              />
            </div>

            <div className="adm-seo-field-row">
              <label className="adm-field-label">Robots</label>
              <select
                className="adm-select"
                style={{ width: "100%" }}
                value={robots || "Index, Follow"}
                onChange={(e) => onChange("robots", e.target.value)}
              >
                {ROBOTS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="adm-seo-field-row">
              <label className="adm-field-label">Schema Markup</label>
              <select
                className="adm-select"
                style={{ width: "100%" }}
                value={schemaMarkup || "TouristDestination"}
                onChange={(e) => onChange("schemaMarkup", e.target.value)}
              >
                {SCHEMA_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <GoogleSearchPreview
            title={metaTitle || fallbackTitle}
            description={metaDescription || fallbackDescription}
            slug={slug}
            canonicalUrl={canonicalUrl}
            section={section}
            image={previewImage}
          />
        </div>
      </div>
    </div>
  );
}
