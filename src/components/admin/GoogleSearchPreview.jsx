"use client";

import { Globe } from "lucide-react";

export default function GoogleSearchPreview({
  title,
  description,
  slug,
  canonicalUrl,
  baseUrl = "https://maximtrip.in",
  section = "holiday",
  image,
}) {
  const cleanTitle = title || "Kashmir Travel Guide | Places to Visit, Things to Do & Travel Tips";
  const cleanDesc =
    description ||
    "Discover handcrafted Kashmir holiday packages, Dal Lake houseboats, Gulmarg Gondola excursions, and scenic valley tours.";

  let displayUrl = `${baseUrl.replace(/^https?:\/\//, "")} › ${section ? `${section} › ` : ""}${
    slug || "kashmir"
  }`;

  if (canonicalUrl && canonicalUrl.trim()) {
    const cleaned = canonicalUrl
      .trim()
      .replace(/^https?:\/\//, "")
      .replace(/\/+$/, "");
    const parts = cleaned.split("/").filter(Boolean);
    if (parts.length > 0) {
      displayUrl = parts.join(" › ");
    }
  }

  return (
    <div className="adm-google-preview">
      <div
        style={{
          fontSize: "13px",
          fontWeight: 800,
          color: "#0F172A",
          marginBottom: "9px",
        }}
      >
        Google Search Preview
      </div>
      <div className="adm-google-url">
        <Globe size={13} style={{ color: "#64748B", flexShrink: 0 }} />
        <span>{displayUrl}</span>
      </div>
      <h4 className="adm-google-title">{cleanTitle}</h4>
      <div className="adm-google-desc-row">
        <p className="adm-google-desc">{cleanDesc}</p>
        {image && (
          <img
            src={image}
            alt={cleanTitle}
            className="adm-google-thumb"
          />
        )}
      </div>
    </div>
  );
}
