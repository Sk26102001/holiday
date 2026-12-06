"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import ImageUpload from "@/components/admin/ImageUpload";
import RichTextField from "@/components/admin/RichTextField";
import SeoSettingsSection from "@/components/admin/SeoSettingsSection";
import {
  Briefcase,
  ArrowLeft,
  Calendar,
  Heart,
  Tag,
  Image as ImageIcon,
  Search,
  CheckCircle2,
  RotateCcw,
  Save,
  X,
} from "lucide-react";

const createEmptyForm = (defaultCat = "Kashmir Tour Packages") => ({
  headline: "",
  slug: "",
  packageCategory: defaultCat,
  subCategory: "Family Tour",
  days: "4 Nights / 5 Days",
  shortDescription: "",
  overview: "",
  isActive: true,
  showInSlider: "No",
  featured: "No",
  bestPrice: 15999,
  maxPrice: 19999,
  priceUnit: "Per Person",
  starting: "Per Person",
  badgeText: "Best Seller",
  badgeType: "bestseller",
  groupSize: "2 to 12 People",
  transportLabel: "Private Vehicle",
  rating: "5",
  cityRoute: "Srinagar - Pahalgam - Gulmarg - Sonmarg",
  location: "Kashmir",
  featureImage: "/images/packages/pkg-kashmir-holiday.jpg",
  heroImage: "/images/hero/hero-dal-lake.jpg",
  galleryImages: [],
  highlights: "",
  meals: "",
  transfer: "",
  hotel: "",
  sightseeing: "",
  highlights_array: ["Shikara Ride", "Gondola Ride", "Scenic Valleys", "Houseboat Stay"],
  inclusions: [
    "Accommodation in verified hotel / houseboat",
    "Daily Breakfast & Dinner",
    "Private vehicle for all transfers & sightseeing",
    "1 Hour Complimentary Shikara Ride on Dal Lake",
    "Toll taxes, parking & driver allowance",
  ],
  exclusions: [
    "Airfare / Train fare",
    "Gulmarg Gondola & Pony ride charges",
    "Entry fees at gardens & monuments",
    "Personal expenses",
  ],
  itinerary: [
    {
      day: 1,
      title: "Arrival in Srinagar – Mughal Gardens & Dal Lake Shikara",
      description:
        "Arrive at Srinagar Airport, transfer to hotel or deluxe houseboat, visit Mughal Gardens and enjoy a serene Shikara ride on Dal Lake.",
      activities: ["Mughal Gardens", "Shikara Ride"],
      meals: ["Dinner"],
      accommodation: "Srinagar Hotel / Houseboat",
      image: "/images/packages/pkg-kashmir-holiday.jpg",
    },
  ],
  termsAndConditions:
    "25% advance payment confirms booking. Balance payable 7 days prior to arrival.",
  cancellationPolicies:
    "More than 15 days: 10% charge. 7-15 days: 25% charge. Less than 7 days: 50-100%.",
  metaTitle: "",
  metaDescription: "",
  metaKeywords: "",
  focusKeyword: "",
  canonicalUrl: "",
  robots: "Index, Follow",
  schemaMarkup: "TouristTrip",
});

export default function PackageForm({ packageId = null }) {
  const router = useRouter();
  const isEditing = Boolean(packageId);

  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState("details");
  const [formData, setFormData] = useState(createEmptyForm());
  const [loading, setLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const catsRes = await api.getCategories();
        const catList = catsRes.success && Array.isArray(catsRes.data) ? catsRes.data : [];
        if (active) setCategories(catList);

        if (packageId) {
          const pkgRes = await api.getPackageById(packageId);
          if (active && pkgRes?.success && pkgRes.data) {
            const full = pkgRes.data;
            const base = createEmptyForm(
              full.packageCategory || catList[0]?.categoryName || "Kashmir Tour Packages"
            );
            setFormData({
              ...base,
              ...full,
              shortDescription: full.shortDescription || full.overview?.slice(0, 220) || "",
              galleryImages: Array.isArray(full.galleryImages) ? full.galleryImages : [],
              highlights_array:
                Array.isArray(full.highlights_array) && full.highlights_array.length > 0
                  ? full.highlights_array
                  : base.highlights_array,
              inclusions:
                Array.isArray(full.inclusions) && full.inclusions.length > 0
                  ? full.inclusions
                  : base.inclusions,
              exclusions:
                Array.isArray(full.exclusions) && full.exclusions.length > 0
                  ? full.exclusions
                  : base.exclusions,
              itinerary:
                Array.isArray(full.itinerary) && full.itinerary.length > 0
                  ? full.itinerary
                  : base.itinerary,
            });
          } else if (active) {
            showToast("error", "Package not found.");
          }
        } else if (active && catList.length > 0) {
          setFormData((prev) => ({
            ...prev,
            packageCategory: prev.packageCategory || catList[0].categoryName,
          }));
        }
      } catch (err) {
        console.error("Failed to load package details:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [packageId]);

  const handleHeadlineChange = (val) => {
    const slugified = val
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setFormData((prev) => {
      const prevAuto = prev.headline ? `${prev.headline} | Maximtrip` : "";
      const nextAuto = val ? `${val} | Maximtrip` : "";
      return {
        ...prev,
        headline: val,
        slug: isEditing ? prev.slug : slugified,
        metaTitle:
          !isEditing && (!prev.metaTitle || prev.metaTitle === prevAuto)
            ? nextAuto
            : prev.metaTitle,
      };
    });
  };

  const handleAddDay = () => {
    setFormData((prev) => ({
      ...prev,
      itinerary: [
        ...prev.itinerary,
        {
          day: prev.itinerary.length + 1,
          title: `Day ${prev.itinerary.length + 1} - Scenic Exploration`,
          description: "Guided sightseeing and transfers.",
          activities: ["Sightseeing"],
          meals: ["Breakfast", "Dinner"],
          accommodation: "Deluxe Hotel",
          image: "",
        },
      ],
    }));
  };

  const handleReset = () => {
    setActiveTab("details");
    setFormData(createEmptyForm(categories[0]?.categoryName || "Kashmir Tour Packages"));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        bestPrice: Number(formData.bestPrice) || 0,
        maxPrice: Number(formData.maxPrice) || Number(formData.bestPrice) || 0,
        galleryImages: Array.isArray(formData.galleryImages)
          ? formData.galleryImages.map((s) => String(s).trim()).filter(Boolean)
          : String(formData.galleryImages || "")
              .split(/[\n,]+/)
              .map((s) => s.trim())
              .filter(Boolean),
      };
      const res = isEditing
        ? await api.updatePackage(packageId, payload)
        : await api.createPackage(payload);

      if (res.success) {
        showToast("success", isEditing ? "Package updated successfully." : "Package created successfully.");
        setTimeout(() => {
          router.push("/admin/packages");
        }, 700);
      } else {
        showToast("error", res.message || res.error || "Failed to save package.");
      }
    } catch {
      showToast("error", "Network error while saving package.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="adm-panel">
      <div className="adm-panel-head">
        <div className="adm-panel-title-group">
          <div className="adm-panel-icon">
            <Briefcase size={20} />
          </div>
          <div>
            <h1 className="adm-panel-title">
              {isEditing ? "Edit Holiday Package" : "Add / Edit Holiday Package"}
            </h1>
            <p className="adm-panel-sub">
              Create or update a holiday package with details, itinerary, pricing and SEO.
            </p>
          </div>
        </div>

        <Link href="/admin/packages" className="adm-btn-outline">
          <ArrowLeft size={14} />
          <span>Back to List</span>
        </Link>
      </div>

      {toast && <div className={`adm-toast ${toast.type}`}>{toast.text}</div>}

      {loading ? (
        <div style={{ padding: "48px 0", textAlign: "center", color: "#64748B", fontWeight: 600 }}>
          Loading package details...
        </div>
      ) : (
        <form onSubmit={handleSave}>
          <div className="adm-editor-split-v">
            {/* Vertical Left Sidebar matching design */}
            <aside className="adm-tabs-v" role="tablist">
              {[
                { key: "details", label: "Package Details", icon: Briefcase },
                { key: "itinerary", label: "Itinerary", icon: Calendar },
                { key: "inclusions", label: "Inclusions & Exclusions", icon: Heart },
                { key: "pricing", label: "Pricing", icon: Tag },
                { key: "media", label: "Media", icon: ImageIcon },
                { key: "seo", label: "SEO Settings", icon: Search },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.key}
                    type="button"
                    className={`adm-tab-v-pill ${activeTab === t.key ? "active" : ""}`}
                    onClick={() => setActiveTab(t.key)}
                  >
                    <Icon size={14} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </aside>

            <div>
              {activeTab === "details" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <Briefcase size={16} />
                    <span>Package Details</span>
                  </div>
                  <div className="adm-form-strip-body" style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <div className="adm-grid-2">
                  <div>
                    <label className="adm-field-label">
                      Package Title <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="adm-input"
                      value={formData.headline}
                      onChange={(e) => handleHeadlineChange(e.target.value)}
                      placeholder="Kashmir Holiday Package"
                      required
                    />
                  </div>
                  <div>
                    <label className="adm-field-label">
                      Package Slug / URL <span className="req">*</span>
                    </label>
                    <div className="adm-slug-wrap">
                      <input
                        type="text"
                        className="adm-input"
                        style={{ paddingRight: "30px" }}
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                        placeholder="kashmir-holiday-package"
                        required
                      />
                      <CheckCircle2 size={15} className="adm-slug-check" />
                    </div>
                    <div className="adm-slug-preview">
                      https://maximtrip.in/Holiday_Packages/package?q={formData.slug || "slug"}
                    </div>
                  </div>
                </div>

                <div className="adm-grid-3">
                  <div>
                    <label className="adm-field-label">
                      Package Category <span className="req">*</span>
                    </label>
                    <select
                      className="adm-select"
                      style={{ width: "100%" }}
                      value={formData.packageCategory}
                      onChange={(e) => setFormData({ ...formData, packageCategory: e.target.value })}
                    >
                      {categories.map((c) => (
                        <option key={c._id || c.Slug} value={c.categoryName}>
                          {c.categoryName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="adm-field-label">
                      Package Type <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="adm-input"
                      value={formData.subCategory || ""}
                      onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                      placeholder="Family Tour"
                    />
                  </div>

                  <div>
                    <label className="adm-field-label">
                      Duration <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="adm-input"
                      value={formData.days}
                      onChange={(e) => setFormData({ ...formData, days: e.target.value })}
                      placeholder="4 Nights / 5 Days"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="adm-field-label">
                    Package Short Description (For Listing) <span className="req">*</span>
                  </label>
                  <textarea
                    rows={2}
                    maxLength={300}
                    className="adm-textarea"
                    value={formData.shortDescription || ""}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    placeholder="Explore the beauty of Kashmir with comfortable stay, transfers and sightseeing."
                  />
                  <div className="adm-char-count">
                    {(formData.shortDescription || "").length} / 300 characters
                  </div>
                </div>

                <div>
                  <label className="adm-field-label">
                    Detailed Description <span className="req">*</span>
                  </label>
                  <RichTextField
                    rows={5}
                    value={formData.overview || ""}
                    onChange={(val) => setFormData({ ...formData, overview: val })}
                    placeholder="Experience the charm of Kashmir..."
                  />
                </div>

                <div className="adm-grid-2">
                  <div>
                    <label className="adm-field-label">City Route *</label>
                    <input
                      type="text"
                      className="adm-input"
                      value={formData.cityRoute}
                      onChange={(e) => setFormData({ ...formData, cityRoute: e.target.value })}
                      placeholder="Srinagar - Pahalgam - Gulmarg - Sonmarg"
                      required
                    />
                  </div>
                  <div>
                    <label className="adm-field-label">Location</label>
                    <input
                      type="text"
                      className="adm-input"
                      value={formData.location || ""}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="Srinagar, Gulmarg, Pahalgam"
                    />
                  </div>
                </div>
                  </div>
                </div>
              )}

              {activeTab === "itinerary" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head" style={{ justifyContent: "space-between" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <Calendar size={16} />
                      <span>Day-by-Day Itinerary ({formData.itinerary.length} Days)</span>
                    </span>
                    <button type="button" onClick={handleAddDay} className="adm-btn-blue" style={{ padding: "5px 12px", fontSize: "12px" }}>
                      + Add Day
                    </button>
                  </div>
                  <div className="adm-form-strip-body">
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {formData.itinerary.map((day, idx) => (
                    <div key={idx} style={{ background: "#FFFFFF", border: "1px solid #DCE7F7", borderRadius: "10px", padding: "10px 12px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                        <span style={{ fontWeight: 800, fontSize: "12.5px", color: "#0A66E6" }}>Day {idx + 1}</span>
                        <button
                          type="button"
                          className="adm-btn-outline"
                          style={{ padding: "3px 10px", fontSize: "11.5px" }}
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              itinerary: prev.itinerary.filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          Remove
                        </button>
                      </div>
                      <input
                        type="text"
                        className="adm-input"
                        style={{ marginBottom: "6px" }}
                        value={day.title}
                        onChange={(e) => {
                          const updated = [...formData.itinerary];
                          updated[idx] = { ...updated[idx], title: e.target.value };
                          setFormData({ ...formData, itinerary: updated });
                        }}
                        placeholder="Day Title"
                      />
                      <textarea
                        rows={2}
                        className="adm-textarea"
                        style={{ marginBottom: "6px" }}
                        value={day.description}
                        onChange={(e) => {
                          const updated = [...formData.itinerary];
                          updated[idx] = { ...updated[idx], description: e.target.value };
                          setFormData({ ...formData, itinerary: updated });
                        }}
                        placeholder="Day Description"
                      />
                      <div className="adm-grid-2">
                        <input
                          type="text"
                          className="adm-input"
                          value={day.accommodation || ""}
                          onChange={(e) => {
                            const updated = [...formData.itinerary];
                            updated[idx] = { ...updated[idx], accommodation: e.target.value };
                            setFormData({ ...formData, itinerary: updated });
                          }}
                          placeholder="Stay / Hotel"
                        />
                        <input
                          type="text"
                          className="adm-input"
                          value={day.image || ""}
                          onChange={(e) => {
                            const updated = [...formData.itinerary];
                            updated[idx] = { ...updated[idx], image: e.target.value };
                            setFormData({ ...formData, itinerary: updated });
                          }}
                          placeholder="Thumbnail URL (/images/...)"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                  </div>
                </div>
              )}

              {activeTab === "inclusions" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <Heart size={16} />
                    <span>Inclusions & Exclusions</span>
                  </div>
                  <div className="adm-form-strip-body adm-grid-2">
                <div className="adm-form-card-box" style={{ background: "#F2FBF5", borderColor: "#BBF7D0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <strong style={{ fontSize: "12.5px", color: "#15803D" }}>Inclusions (✔)</strong>
                    <button
                      type="button"
                      className="adm-btn-outline"
                      style={{ padding: "3px 10px", fontSize: "11.5px" }}
                      onClick={() => {
                        const val = prompt("Add inclusion item:");
                        if (val?.trim()) setFormData({ ...formData, inclusions: [...formData.inclusions, val.trim()] });
                      }}
                    >
                      + Add
                    </button>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {formData.inclusions.map((item, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: "8px", background: "#FFFFFF", padding: "6px 9px", borderRadius: "7px", fontSize: "12px" }}>
                        <span>✔ {item}</span>
                        <button
                          type="button"
                          className="adm-icon-btn"
                          onClick={() => setFormData({ ...formData, inclusions: formData.inclusions.filter((_, idx) => idx !== i) })}
                          title="Remove inclusion"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="adm-form-card-box" style={{ background: "#FEF5F5", borderColor: "#FECACA" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <strong style={{ fontSize: "12.5px", color: "#B91C1C" }}>Exclusions (✘)</strong>
                    <button
                      type="button"
                      className="adm-btn-outline"
                      style={{ padding: "3px 10px", fontSize: "11.5px" }}
                      onClick={() => {
                        const val = prompt("Add exclusion item:");
                        if (val?.trim()) setFormData({ ...formData, exclusions: [...formData.exclusions, val.trim()] });
                      }}
                    >
                      + Add
                    </button>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {formData.exclusions.map((item, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: "8px", background: "#FFFFFF", padding: "6px 9px", borderRadius: "7px", fontSize: "12px" }}>
                        <span>✘ {item}</span>
                        <button
                          type="button"
                          className="adm-icon-btn"
                          onClick={() => setFormData({ ...formData, exclusions: formData.exclusions.filter((_, idx) => idx !== i) })}
                          title="Remove exclusion"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                  </div>
                </div>
              )}

              {activeTab === "pricing" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <Tag size={16} />
                    <span>Pricing & Badges</span>
                  </div>
                  <div className="adm-form-strip-body adm-grid-2">
                <div>
                  <label className="adm-field-label">Starting Price (₹) *</label>
                  <input
                    type="number"
                    className="adm-input"
                    value={formData.bestPrice}
                    onChange={(e) => setFormData({ ...formData, bestPrice: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="adm-field-label">Original / Max Price (₹)</label>
                  <input
                    type="number"
                    className="adm-input"
                    value={formData.maxPrice}
                    onChange={(e) => setFormData({ ...formData, maxPrice: e.target.value })}
                  />
                </div>
                <div>
                  <label className="adm-field-label">Price Unit</label>
                  <select
                    className="adm-select"
                    style={{ width: "100%" }}
                    value={formData.priceUnit || "Per Person"}
                    onChange={(e) => setFormData({ ...formData, priceUnit: e.target.value, starting: e.target.value })}
                  >
                    <option value="Per Person">Per Person</option>
                    <option value="Per Couple">Per Couple</option>
                  </select>
                </div>
                <div>
                  <label className="adm-field-label">Badge Text</label>
                  <input
                    type="text"
                    className="adm-input"
                    value={formData.badgeText || ""}
                    onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                    placeholder="Best Seller / Premium / Trending"
                  />
                </div>
                <div>
                  <label className="adm-field-label">Badge Theme</label>
                  <select
                    className="adm-select"
                    style={{ width: "100%" }}
                    value={formData.badgeType || "bestseller"}
                    onChange={(e) => setFormData({ ...formData, badgeType: e.target.value })}
                  >
                    <option value="bestseller">Green (Best Seller)</option>
                    <option value="premium">Purple (Premium)</option>
                    <option value="trending">Orange/Red (Trending / Best Deal)</option>
                    <option value="honeymoon">Pink (Honeymoon)</option>
                  </select>
                </div>
                <div>
                  <label className="adm-field-label">Group Size & Transport</label>
                  <div className="adm-grid-2">
                    <input
                      type="text"
                      className="adm-input"
                      value={formData.groupSize || ""}
                      onChange={(e) => setFormData({ ...formData, groupSize: e.target.value })}
                      placeholder="2 to 12 People"
                    />
                    <input
                      type="text"
                      className="adm-input"
                      value={formData.transportLabel || ""}
                      onChange={(e) => setFormData({ ...formData, transportLabel: e.target.value })}
                      placeholder="Private Vehicle"
                    />
                  </div>
                </div>
                  </div>
                </div>
              )}

              {activeTab === "media" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <ImageIcon size={16} />
                    <span>Package Media & Gallery</span>
                  </div>
                  <div className="adm-form-strip-body" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <ImageUpload
                  label="Package Listing / Card Image *"
                  value={formData.featureImage}
                  onChange={(url) => setFormData({ ...formData, featureImage: url })}
                />
                <div>
                  <label className="adm-field-label">Hero Banner Image URL</label>
                  <input
                    type="text"
                    className="adm-input"
                    value={formData.heroImage || ""}
                    onChange={(e) => setFormData({ ...formData, heroImage: e.target.value })}
                    placeholder="/images/hero/hero-dal-lake.jpg"
                  />
                </div>
                <div>
                  <label className="adm-field-label">Detail Gallery Image URLs (one per line)</label>
                  <textarea
                    rows={3}
                    className="adm-textarea"
                    value={Array.isArray(formData.galleryImages) ? formData.galleryImages.join("\n") : formData.galleryImages || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        galleryImages: e.target.value.split(/[\n,]+/).map((s) => s.trim()),
                      })
                    }
                  />
                  </div>
                  </div>
                </div>
              )}

              {activeTab === "seo" && (
                <SeoSettingsSection
                  metaTitle={formData.metaTitle}
                  metaDescription={formData.metaDescription}
                  focusKeyword={formData.focusKeyword}
                  secondaryKeywords={formData.metaKeywords}
                  canonicalUrl={formData.canonicalUrl}
                  robots={formData.robots || "Index, Follow"}
                  schemaMarkup={formData.schemaMarkup || "TouristTrip"}
                  fallbackTitle={`${formData.headline || "Kashmir Holiday"} | Maximtrip`}
                  fallbackDescription={formData.shortDescription}
                  slug={formData.slug}
                  section="Holiday_Packages"
                  previewImage={formData.featureImage}
                  onChange={(field, val) =>
                    setFormData((prev) => ({
                      ...prev,
                      [field === "secondaryKeywords" ? "metaKeywords" : field]: val,
                    }))
                  }
                />
              )}
            </div>
          </div>

          {/* Bottom Status + Homepage Toggle + Actions Bar */}
            <div className="adm-editor-footer">
              <div style={{ display: "flex", alignItems: "center", gap: "18px", flexWrap: "wrap" }}>
                <div style={{ minWidth: "170px" }}>
                  <label className="adm-field-label">
                    Package Status <span className="req">*</span>
                  </label>
                  <select
                    className="adm-select"
                    style={{
                      width: "100%",
                      backgroundColor: formData.isActive !== false ? "#DCFCE7" : "#FEF3C7",
                      color: formData.isActive !== false ? "#15803D" : "#B45309",
                      borderColor: formData.isActive !== false ? "#86EFAC" : "#FCD34D",
                    }}
                    value={formData.isActive !== false ? "Published" : "Draft"}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.value === "Published" })}
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "16px" }}>
                  <span style={{ fontSize: "12.5px", fontWeight: 700, color: "#0F172A" }}>
                    Show on Homepage
                  </span>
                  <button
                    type="button"
                    aria-label="Show on Homepage"
                    className={`adm-toggle-switch ${formData.showInSlider === "Yes" || formData.featured === "Yes" ? "on" : ""}`}
                    onClick={() => {
                      const nextOn = !(formData.showInSlider === "Yes" || formData.featured === "Yes");
                      setFormData({
                        ...formData,
                        featured: nextOn ? "Yes" : "No",
                        showInSlider: nextOn ? "Yes" : "No",
                      });
                    }}
                  >
                    <span className="adm-toggle-knob" />
                  </button>
                </div>
              </div>

              <div className="adm-footer-btns">
                {!isEditing && (
                  <button type="button" className="adm-btn-outline" onClick={handleReset}>
                    <RotateCcw size={13} />
                    <span>Reset</span>
                  </button>
                )}
                <button type="submit" disabled={isSaving} className="adm-btn-orange">
                  <Save size={14} />
                  <span>{isSaving ? "Saving..." : "Save Package"}</span>
                </button>
              </div>
            </div>
          </form>
      )}
    </section>
  );
}
