"use client";

import { useState, useEffect, useMemo } from "react";
import { api } from "@/lib/api";
import SeoSettingsSection from "@/components/admin/SeoSettingsSection";
import {
  Search,
  Globe,
  Briefcase,
  BookOpen,
  MapPin,
  Layers,
  FileText,
  CheckCircle2,
  RotateCcw,
  Save,
} from "lucide-react";

const TABS = [
  { key: "global", label: "Homepage SEO", icon: Globe },
  { key: "packages", label: "Holiday Packages", icon: Briefcase },
  { key: "blogs", label: "Blogs", icon: BookOpen },
  { key: "destinations", label: "Top Destinations", icon: MapPin },
  { key: "categories", label: "Categories", icon: Layers },
  { key: "pages", label: "Custom Pages", icon: FileText },
];

const DEFAULT_GLOBAL_SEO = {
  metaTitle: "Maximtrip | Best Kashmir Tour & Holiday Packages 2026",
  metaDescription:
    "Book handcrafted Kashmir holiday packages, Dal Lake houseboats, Gulmarg Gondola excursions, Pahalgam & Sonmarg valley tours at best prices.",
  focusKeyword: "Kashmir holiday packages",
  secondaryKeywords: "Kashmir tour packages, Srinagar holiday, Gulmarg ski packages, Maximtrip",
  canonicalUrl: "https://maximtrip.in",
  robots: "Index, Follow",
  schemaMarkup: "TravelAgency",
  ogImage: "/images/hero/hero-dal-lake.jpg",
};

function mapItemToSeoForm(tabKey, item) {
  if (!item) return DEFAULT_GLOBAL_SEO;

  if (tabKey === "packages") {
    return {
      metaTitle: item.metaTitle || `${item.headline || "Kashmir Holiday Package"} | Maximtrip`,
      metaDescription: item.metaDescription || item.shortDescription || "",
      focusKeyword: item.focusKeyword || "",
      secondaryKeywords: item.metaKeywords || "",
      canonicalUrl:
        item.canonicalUrl ||
        `https://maximtrip.in/Holiday_Packages/package?q=${item.slug || ""}`,
      robots: item.robots || "Index, Follow",
      schemaMarkup: item.schemaMarkup || "TouristTrip",
      ogImage: item.featureImage || "/images/packages/pkg-kashmir-holiday.jpg",
    };
  }

  if (tabKey === "categories") {
    return {
      metaTitle: item.metaTitle || `${item.categoryName || "Kashmir Tours"} | Maximtrip`,
      metaDescription: item.metaDiscription || item.headline || "",
      focusKeyword: item.focusKeyword || "",
      secondaryKeywords: item.metaKeywords || "",
      canonicalUrl:
        item.canonicalUrl ||
        `https://maximtrip.in/Holiday_Category/category?q=${item.Slug || ""}`,
      robots: item.robots || "Index, Follow",
      schemaMarkup: item.schemaMarkup || "CollectionPage",
      ogImage: item.image || "/images/kashmir/dal-lake-hero.png",
    };
  }

  const section =
    tabKey === "blogs" ? "blogs" : tabKey === "destinations" ? "destinations" : "Pages";
  const defaultSchema =
    tabKey === "blogs"
      ? "BlogPosting"
      : tabKey === "destinations"
      ? "TouristDestination"
      : "WebPage";

  return {
    metaTitle: item.metaTitle || item.title || "",
    metaDescription: item.metaDescription || item.shotDescription || "",
    focusKeyword: item.focusKeyword || "",
    secondaryKeywords: item.metaKeyword || "",
    canonicalUrl: item.canonicalUrl || `https://maximtrip.in/${section}/${item.slug || ""}`,
    robots: item.robots || "Index, Follow",
    schemaMarkup: item.schemaMarkup || defaultSchema,
    ogImage: item.image || "/images/kashmir/dal-lake-hero.png",
  };
}

function calcSeoScore(seo) {
  let score = 30;
  if (seo.metaTitle?.trim()) score += 15;
  if (seo.metaDescription?.trim()) score += 15;
  if (seo.focusKeyword?.trim()) score += 15;
  if (seo.secondaryKeywords?.trim()) score += 10;
  if (seo.canonicalUrl?.trim()) score += 5;
  if (seo.robots) score += 5;
  if (seo.schemaMarkup) score += 5;
  return Math.min(100, score);
}

export default function AdminSeoPage() {
  const [activeTab, setActiveTab] = useState("global");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [siteSettings, setSiteSettings] = useState(null);
  const [collections, setCollections] = useState({
    packages: [],
    blogs: [],
    destinations: [],
    categories: [],
    pages: [],
  });

  const [selectedId, setSelectedId] = useState(null);
  const [seoForm, setSeoForm] = useState(DEFAULT_GLOBAL_SEO);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [settingsRes, pkgRes, blogRes, destRes, catRes, pageRes] = await Promise.all([
        api.getSettings(),
        api.getPackages({ all: true, limit: 100 }),
        api.getBlogs(),
        api.getDestinations(),
        api.getCategories(),
        api.getPages(),
      ]);

      const loadedSettings = settingsRes?.success ? settingsRes.data : null;
      setSiteSettings(loadedSettings);

      const nextCollections = {
        packages: pkgRes?.success && Array.isArray(pkgRes.data) ? pkgRes.data : [],
        blogs: blogRes?.success && Array.isArray(blogRes.data) ? blogRes.data : [],
        destinations: destRes?.success && Array.isArray(destRes.data) ? destRes.data : [],
        categories: catRes?.success && Array.isArray(catRes.data) ? catRes.data : [],
        pages: pageRes?.success && Array.isArray(pageRes.data) ? pageRes.data : [],
      };
      setCollections(nextCollections);

      if (activeTab === "global") {
        const s = loadedSettings?.seo || {};
        setSeoForm({
          metaTitle: s.metaTitle || DEFAULT_GLOBAL_SEO.metaTitle,
          metaDescription: s.metaDescription || DEFAULT_GLOBAL_SEO.metaDescription,
          focusKeyword: s.focusKeyword || DEFAULT_GLOBAL_SEO.focusKeyword,
          secondaryKeywords: s.metaKeywords || DEFAULT_GLOBAL_SEO.secondaryKeywords,
          canonicalUrl: s.canonicalUrl || DEFAULT_GLOBAL_SEO.canonicalUrl,
          robots: s.robots || "Index, Follow",
          schemaMarkup: s.schemaMarkup || "TravelAgency",
          ogImage: s.ogImage || DEFAULT_GLOBAL_SEO.ogImage,
        });
      }
    } catch (err) {
      console.error("Failed to load SEO records:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentItems = useMemo(() => {
    if (activeTab === "global") return [];
    const list = collections[activeTab] || [];
    const q = searchTerm.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) => {
      const label = item.headline || item.title || item.categoryName || "";
      const slug = item.slug || item.Slug || "";
      return `${label} ${slug}`.toLowerCase().includes(q);
    });
  }, [activeTab, collections, searchTerm]);

  const handleTabSwitch = (nextTab) => {
    setActiveTab(nextTab);
    setSearchTerm("");
    if (nextTab === "global") {
      setSelectedId(null);
      const s = siteSettings?.seo || {};
      setSeoForm({
        metaTitle: s.metaTitle || DEFAULT_GLOBAL_SEO.metaTitle,
        metaDescription: s.metaDescription || DEFAULT_GLOBAL_SEO.metaDescription,
        focusKeyword: s.focusKeyword || DEFAULT_GLOBAL_SEO.focusKeyword,
        secondaryKeywords: s.metaKeywords || DEFAULT_GLOBAL_SEO.secondaryKeywords,
        canonicalUrl: s.canonicalUrl || DEFAULT_GLOBAL_SEO.canonicalUrl,
        robots: s.robots || "Index, Follow",
        schemaMarkup: s.schemaMarkup || "TravelAgency",
        ogImage: s.ogImage || DEFAULT_GLOBAL_SEO.ogImage,
      });
    } else {
      const first = (collections[nextTab] || [])[0] || null;
      setSelectedId(first?._id || null);
      setSeoForm(first ? mapItemToSeoForm(nextTab, first) : DEFAULT_GLOBAL_SEO);
    }
  };

  const selectEntity = (item) => {
    setSelectedId(item._id);
    setSeoForm(mapItemToSeoForm(activeTab, item));
  };

  const selectedEntity = useMemo(
    () => currentItems.find((i) => i._id === selectedId) || null,
    [currentItems, selectedId]
  );

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (activeTab === "global") {
        const res = await api.updateSettings({
          ...(siteSettings || {}),
          seo: {
            metaTitle: seoForm.metaTitle,
            metaDescription: seoForm.metaDescription,
            focusKeyword: seoForm.focusKeyword,
            metaKeywords: seoForm.secondaryKeywords,
            canonicalUrl: seoForm.canonicalUrl,
            robots: seoForm.robots,
            schemaMarkup: seoForm.schemaMarkup,
            ogImage: seoForm.ogImage,
          },
        });
        if (res.success && res.data) {
          setSiteSettings(res.data);
          showToast("Global Homepage SEO settings saved!");
        } else {
          showToast(res.message || "Failed to save homepage SEO", "error");
        }
      } else if (selectedId) {
        let res;
        if (activeTab === "packages") {
          const fullRes = await api.getPackageById(selectedId);
          const full = fullRes?.success && fullRes.data ? fullRes.data : selectedEntity;
          res = await api.updatePackage(selectedId, {
            ...full,
            metaTitle: seoForm.metaTitle,
            metaDescription: seoForm.metaDescription,
            focusKeyword: seoForm.focusKeyword,
            metaKeywords: seoForm.secondaryKeywords,
            canonicalUrl: seoForm.canonicalUrl,
            robots: seoForm.robots,
            schemaMarkup: seoForm.schemaMarkup,
          });
        } else if (activeTab === "blogs") {
          const fullRes = await api.getBlogById(selectedId);
          const full = fullRes?.success && fullRes.data ? fullRes.data : selectedEntity;
          res = await api.updateBlog(selectedId, {
            ...full,
            metaTitle: seoForm.metaTitle,
            metaDescription: seoForm.metaDescription,
            focusKeyword: seoForm.focusKeyword,
            metaKeyword: seoForm.secondaryKeywords,
            canonicalUrl: seoForm.canonicalUrl,
            robots: seoForm.robots,
            schemaMarkup: seoForm.schemaMarkup,
          });
        } else if (activeTab === "destinations") {
          const fullRes = await api.getDestinationById(selectedId);
          const full = fullRes?.success && fullRes.data ? fullRes.data : selectedEntity;
          res = await api.updateDestination(selectedId, {
            ...full,
            metaTitle: seoForm.metaTitle,
            metaDescription: seoForm.metaDescription,
            focusKeyword: seoForm.focusKeyword,
            metaKeyword: seoForm.secondaryKeywords,
            canonicalUrl: seoForm.canonicalUrl,
            robots: seoForm.robots,
            schemaMarkup: seoForm.schemaMarkup,
          });
        } else if (activeTab === "categories") {
          const fullRes = await api.getCategoryById(selectedId);
          const full = fullRes?.success && fullRes.data ? fullRes.data : selectedEntity;
          res = await api.updateCategory(selectedId, {
            ...full,
            metaTitle: seoForm.metaTitle,
            metaDiscription: seoForm.metaDescription,
            focusKeyword: seoForm.focusKeyword,
            metaKeywords: seoForm.secondaryKeywords,
            canonicalUrl: seoForm.canonicalUrl,
            robots: seoForm.robots,
            schemaMarkup: seoForm.schemaMarkup,
          });
        } else if (activeTab === "pages") {
          const fullRes = await api.getPageById(selectedId);
          const full = fullRes?.success && fullRes.data ? fullRes.data : selectedEntity;
          res = await api.updatePage(selectedId, {
            ...full,
            metaTitle: seoForm.metaTitle,
            metaDescription: seoForm.metaDescription,
            focusKeyword: seoForm.focusKeyword,
            metaKeyword: seoForm.secondaryKeywords,
            canonicalUrl: seoForm.canonicalUrl,
            robots: seoForm.robots,
            schemaMarkup: seoForm.schemaMarkup,
          });
        }

        if (res?.success) {
          showToast("SEO settings updated in database!");
          await loadAll();
        } else {
          showToast(res?.message || "Failed to update SEO", "error");
        }
      }
    } catch {
      showToast("Error saving SEO settings", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="adm-panel">
      <div className="adm-panel-head">
        <div className="adm-panel-title-group">
          <div className="adm-panel-icon" style={{ width: 44, height: 44 }}>
            <Search size={22} />
          </div>
          <div>
            <h1 className="adm-panel-title" style={{ fontSize: 24 }}>
              SEO Settings Manager
            </h1>
            <p className="adm-panel-sub">
              Manage Meta Title, Meta Description, Focus & Secondary Keywords, Canonical URL, Robots & Schema Markup across every page.
            </p>
          </div>
        </div>
      </div>

      {toast && <div className={`adm-toast ${toast.type}`}>{toast.msg}</div>}

      {loading ? (
        <div style={{ padding: 48, textAlign: "center", color: "#64748B", fontWeight: 600 }}>
          Loading SEO records...
        </div>
      ) : (
        <form onSubmit={handleSave}>
          <div className="adm-editor-split-v">
            {/* Vertical Left Sidebar matching design */}
            <aside className="adm-tabs-v">
              {TABS.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.key}
                    type="button"
                    className={`adm-tab-v-pill ${activeTab === t.key ? "active" : ""}`}
                    onClick={() => handleTabSwitch(t.key)}
                  >
                    <Icon size={14} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </aside>

            <div>
              {activeTab !== "global" && (
                <div className="adm-split-grid adm-seo-entity-grid">
                  {/* Entity Selector Card */}
                  <div className="adm-form-strip-card">
                    <div className="adm-form-strip-head">
                      <Search size={15} />
                      <span>Select Item</span>
                    </div>
                    <div className="adm-form-strip-body">
                      <div className="adm-search-box" style={{ marginBottom: 10 }}>
                        <Search size={14} />
                        <input
                          type="text"
                          placeholder={`Search ${activeTab}...`}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </div>

                      <div
                        style={{
                          maxHeight: 410,
                          overflowY: "auto",
                          display: "flex",
                          flexDirection: "column",
                          gap: 6,
                        }}
                      >
                        {currentItems.length === 0 ? (
                          <div style={{ padding: 24, textAlign: "center", color: "#64748B", fontSize: 12.5 }}>
                            No matching items found.
                          </div>
                        ) : (
                          currentItems.map((item) => {
                            const label = item.headline || item.title || item.categoryName || "Untitled";
                            const slug = item.slug || item.Slug || "";
                            const mapped = mapItemToSeoForm(activeTab, item);
                            const score = calcSeoScore(mapped);
                            const isSel = selectedId === item._id;

                            return (
                              <button
                                key={item._id}
                                type="button"
                                onClick={() => selectEntity(item)}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 10,
                                  padding: "10px 12px",
                                  borderRadius: 10,
                                  border: isSel ? "2px solid #0050B1" : "1px solid #DCE7F7",
                                  background: isSel ? "#EFF6FF" : "#FFFFFF",
                                  textAlign: "left",
                                  cursor: "pointer",
                                }}
                              >
                                <div style={{ minWidth: 0 }}>
                                  <div
                                    className="adm-title-main"
                                    style={{
                                      whiteSpace: "nowrap",
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                    }}
                                  >
                                    {label}
                                  </div>
                                  <div className="adm-title-sub">/{slug}</div>
                                </div>
                                <span className="adm-seo-score" style={{ flexShrink: 0 }}>
                                  <CheckCircle2 size={13} color={score >= 80 ? "#16A34A" : "#F97316"} />
                                  <span>{score}%</span>
                                </span>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Cloned SEO Settings Card */}
                  <div>
                    <SeoSettingsSection
                      title={`SEO Settings — ${
                        selectedEntity?.headline ||
                        selectedEntity?.title ||
                        selectedEntity?.categoryName ||
                        "Select an item"
                      }`}
                      metaTitle={seoForm.metaTitle}
                      metaDescription={seoForm.metaDescription}
                      focusKeyword={seoForm.focusKeyword}
                      secondaryKeywords={seoForm.secondaryKeywords}
                      canonicalUrl={seoForm.canonicalUrl}
                      robots={seoForm.robots}
                      schemaMarkup={seoForm.schemaMarkup}
                      fallbackTitle={
                        selectedEntity?.headline ||
                        selectedEntity?.title ||
                        selectedEntity?.categoryName ||
                        ""
                      }
                      fallbackDescription={
                        selectedEntity?.shortDescription ||
                        selectedEntity?.shotDescription ||
                        selectedEntity?.headline ||
                        ""
                      }
                      slug={selectedEntity?.slug || selectedEntity?.Slug || ""}
                      section={activeTab === "pages" ? "Pages" : activeTab}
                      previewImage={seoForm.ogImage}
                      onChange={(field, val) => setSeoForm((prev) => ({ ...prev, [field]: val }))}
                    />
                  </div>
                </div>
              )}

              {activeTab === "global" && (
                <SeoSettingsSection
                  title="SEO Settings — Homepage (Global)"
                  metaTitle={seoForm.metaTitle}
                  metaDescription={seoForm.metaDescription}
                  focusKeyword={seoForm.focusKeyword}
                  secondaryKeywords={seoForm.secondaryKeywords}
                  canonicalUrl={seoForm.canonicalUrl}
                  robots={seoForm.robots}
                  schemaMarkup={seoForm.schemaMarkup}
                  fallbackTitle={DEFAULT_GLOBAL_SEO.metaTitle}
                  fallbackDescription={DEFAULT_GLOBAL_SEO.metaDescription}
                  slug=""
                  section=""
                  previewImage={seoForm.ogImage}
                  onChange={(field, val) => setSeoForm((prev) => ({ ...prev, [field]: val }))}
                />
              )}
            </div>
          </div>

          <div className="adm-editor-footer">
            <span style={{ fontSize: "12.5px", fontWeight: 700, color: "#15803D" }}>
              SEO Completeness: {calcSeoScore(seoForm)}%
            </span>
            <div className="adm-footer-btns">
              <button
                type="button"
                className="adm-btn-outline"
                onClick={() => handleTabSwitch(activeTab)}
              >
                <RotateCcw size={13} /> Reset
              </button>
              <button
                type="submit"
                disabled={saving || (activeTab !== "global" && !selectedId)}
                className="adm-btn-orange"
              >
                <Save size={14} /> {saving ? "Saving..." : "Save SEO Settings"}
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
