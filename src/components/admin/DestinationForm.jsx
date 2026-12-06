"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import ImageUpload from "@/components/admin/ImageUpload";
import RichTextField from "@/components/admin/RichTextField";
import SeoSettingsSection from "@/components/admin/SeoSettingsSection";
import {
  MapPin,
  ArrowLeft,
  Search,
  Image as ImageIcon,
  CheckCircle2,
  RotateCcw,
  Save,
} from "lucide-react";

const createEmptyDestination = () => ({
  title: "",
  slug: "",
  region: "Jammu & Kashmir",
  destinationType: "Hill Station",
  displayOrder: 1,
  shotDescription: "",
  description: "",
  image: "/images/populardestination/1img.jpg",
  galleryImages: [],
  status: "Active",
  metaTitle: "",
  metaDescription: "",
  metaKeyword: "",
  focusKeyword: "",
  canonicalUrl: "",
  robots: "Index, Follow",
  schemaMarkup: "TouristDestination",
});

function computeSeoPercent(item) {
  let score = 50;
  if (item.slug?.length > 2) score += 15;
  if (item.shotDescription?.length > 12) score += 10;
  if (item.metaTitle?.length > 10) score += 10;
  if (item.metaDescription?.length > 20) score += 10;
  if (item.focusKeyword || item.metaKeyword) score += 5;
  return Math.min(100, score);
}

export default function DestinationForm({ destinationId = null }) {
  const router = useRouter();
  const isEditing = Boolean(destinationId);

  const [editorTab, setEditorTab] = useState("details");
  const [formData, setFormData] = useState(createEmptyDestination());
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
      if (!destinationId) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.getDestinationById(destinationId);
        if (active && res?.success && res.data) {
          const full = res.data;
          setFormData({
            ...createEmptyDestination(),
            ...full,
            region: full.region || "Jammu & Kashmir",
            destinationType: full.destinationType || "Hill Station",
            displayOrder: full.displayOrder || 1,
            galleryImages: Array.isArray(full.galleryImages) ? full.galleryImages : [],
          });
        } else if (active) {
          showToast("error", "Destination not found.");
        }
      } catch (err) {
        console.error("Failed to load destination:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [destinationId]);

  const handleReset = () => {
    setEditorTab("details");
    setFormData(createEmptyDestination());
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        displayOrder: Number(formData.displayOrder) || 1,
      };
      const res = isEditing
        ? await api.updateDestination(destinationId, payload)
        : await api.createDestination(payload);
      if (res.success) {
        showToast(
          "success",
          isEditing ? "Destination updated successfully." : "Destination created successfully."
        );
        setTimeout(() => {
          router.push("/admin/destinations");
        }, 700);
      } else {
        showToast("error", res.message || res.error || "Failed to save destination.");
      }
    } catch {
      showToast("error", "Error saving destination.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="adm-panel">
      <div className="adm-panel-head">
        <div className="adm-panel-title-group">
          <div className="adm-panel-icon">
            <MapPin size={20} />
          </div>
          <div>
            <h1 className="adm-panel-title">Add / Edit Destination</h1>
            <p className="adm-panel-sub">
              Create a new destination or update an existing destination with details, images and SEO.
            </p>
          </div>
        </div>

        <Link href="/admin/destinations" className="adm-btn-outline">
          <ArrowLeft size={14} />
          <span>Back to Destination List</span>
        </Link>
      </div>

      {toast && <div className={`adm-toast ${toast.type}`}>{toast.text}</div>}

      {loading ? (
        <div style={{ padding: "48px 0", textAlign: "center", color: "#64748B", fontWeight: 600 }}>
          Loading destination editor...
        </div>
      ) : (
        <form onSubmit={handleSave}>
          <div className="adm-editor-split-v">
            <div className="adm-tabs-v">
              {[
                { key: "details", label: "Destination Details", icon: MapPin },
                { key: "seo", label: "SEO Settings", icon: Search },
                { key: "media", label: "Media / Gallery", icon: ImageIcon },
                { key: "publish", label: "Publish", icon: CheckCircle2 },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.key}
                    type="button"
                    className={`adm-tab-v-pill ${editorTab === t.key ? "active" : ""}`}
                    onClick={() => setEditorTab(t.key)}
                  >
                    <Icon size={14} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {editorTab === "details" && (
                <div className="adm-form-strip-card">
                    <div className="adm-form-strip-head">
                      <MapPin size={16} />
                      <span>Destination Details</span>
                    </div>
                    <div className="adm-form-strip-body" style={{ display: "flex", flexDirection: "column", gap: "11px" }}>
                    <div className="adm-grid-2">
                      <div>
                        <label className="adm-field-label">
                          Destination Name <span className="req">*</span>
                        </label>
                        <input
                          type="text"
                          className="adm-input"
                          value={formData.title}
                          onChange={(e) => {
                            const val = e.target.value;
                            const s = val
                              .toLowerCase()
                              .replace(/[^\w\s-]/g, "")
                              .replace(/[\s_-]+/g, "-")
                              .replace(/^-+|-+$/g, "");
                            setFormData((prev) => {
                              const prevAuto = prev.title ? `${prev.title} Travel Guide | Maximtrip` : "";
                              const nextAuto = val ? `${val} Travel Guide | Maximtrip` : "";
                              return {
                                ...prev,
                                title: val,
                                slug: isEditing ? prev.slug : s,
                                metaTitle:
                                  !isEditing && (!prev.metaTitle || prev.metaTitle === prevAuto)
                                    ? nextAuto
                                    : prev.metaTitle,
                              };
                            });
                          }}
                          placeholder="Srinagar"
                          required
                        />
                      </div>
                      <div>
                        <label className="adm-field-label">
                          URL Slug <span className="req">*</span>
                        </label>
                        <div className="adm-slug-wrap">
                          <input
                            type="text"
                            className="adm-input"
                            style={{ paddingRight: "30px" }}
                            value={formData.slug}
                            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                            required
                          />
                          <CheckCircle2 size={14} className="adm-slug-check" />
                        </div>
                      </div>
                    </div>

                    <div className="adm-grid-3">
                      <div>
                        <label className="adm-field-label">
                          Region / State <span className="req">*</span>
                        </label>
                        <select
                          className="adm-select"
                          style={{ width: "100%" }}
                          value={formData.region}
                          onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                        >
                          <option value="Jammu & Kashmir">Jammu & Kashmir</option>
                          <option value="Ladakh">Ladakh</option>
                          <option value="Kashmir Valley">Kashmir Valley</option>
                        </select>
                      </div>
                      <div>
                        <label className="adm-field-label">
                          Destination Type <span className="req">*</span>
                        </label>
                        <select
                          className="adm-select"
                          style={{ width: "100%" }}
                          value={formData.destinationType}
                          onChange={(e) => setFormData({ ...formData, destinationType: e.target.value })}
                        >
                          <option value="Hill Station">Hill Station</option>
                          <option value="Lake City">Lake City</option>
                          <option value="Ski Resort">Ski Resort</option>
                          <option value="Alpine Meadow">Alpine Meadow</option>
                        </select>
                      </div>
                      <div>
                        <label className="adm-field-label">Display Order</label>
                        <input
                          type="number"
                          className="adm-input"
                          value={formData.displayOrder}
                          onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="adm-field-label">
                        Short Description (For Listing) <span className="req">*</span>
                      </label>
                      <textarea
                        rows={2}
                        maxLength={160}
                        className="adm-textarea"
                        value={formData.shotDescription || ""}
                        onChange={(e) => setFormData({ ...formData, shotDescription: e.target.value })}
                        placeholder="The Lake City of Kashmir — Dal Lake houseboats and Mughal Gardens."
                      />
                      <div className="adm-char-count">
                        {(formData.shotDescription || "").length} / 160 characters
                      </div>
                    </div>

                    <div>
                      <label className="adm-field-label">
                        Detailed Description <span className="req">*</span>
                      </label>
                      <RichTextField
                        rows={5}
                        value={formData.description || ""}
                        onChange={(val) => setFormData({ ...formData, description: val })}
                        placeholder="Detailed travel guide for visitors..."
                      />
                    </div>
                    </div>
                </div>
              )}

              {editorTab === "seo" && (
                <SeoSettingsSection
                  metaTitle={formData.metaTitle}
                  metaDescription={formData.metaDescription}
                  focusKeyword={formData.focusKeyword}
                  secondaryKeywords={formData.metaKeyword}
                  canonicalUrl={formData.canonicalUrl}
                  robots={formData.robots || "Index, Follow"}
                  schemaMarkup={formData.schemaMarkup || "TouristDestination"}
                  fallbackTitle={`${formData.title || "Kashmir"} Travel Guide`}
                  fallbackDescription={formData.shotDescription}
                  slug={formData.slug}
                  section="destinations"
                  previewImage={formData.image}
                  onChange={(field, val) =>
                    setFormData((prev) => ({
                      ...prev,
                      [field === "secondaryKeywords" ? "metaKeyword" : field]: val,
                    }))
                  }
                />
              )}

              {editorTab === "media" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <ImageIcon size={16} />
                    <span>Media / Gallery</span>
                  </div>
                  <div className="adm-form-strip-body" style={{ display: "grid", gap: 12 }}>
                    <ImageUpload
                      label="Destination Banner Image *"
                      value={formData.image}
                      onChange={(url) => setFormData({ ...formData, image: url })}
                    />
                    <div>
                      <label className="adm-field-label">Gallery Image URLs (one per line)</label>
                      <textarea
                        rows={3}
                        className="adm-textarea"
                        value={Array.isArray(formData.galleryImages) ? formData.galleryImages.join("\n") : ""}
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

              {editorTab === "publish" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <CheckCircle2 size={16} />
                    <span>Publish Settings</span>
                  </div>
                  <div className="adm-form-strip-body">
                    <label className="adm-field-label">Destination Visibility Status</label>
                    <select
                      className="adm-select"
                      style={{ width: "100%" }}
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="Active">Published (Active)</option>
                      <option value="Draft">Draft</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="adm-editor-footer">
            <span style={{ fontSize: "12px", fontWeight: 700, color: "#15803D" }}>
              SEO Score: {computeSeoPercent(formData)}%
            </span>
            <div className="adm-footer-btns">
              {!isEditing && (
                <button type="button" className="adm-btn-outline" onClick={handleReset}>
                  <RotateCcw size={13} />
                  <span>Reset</span>
                </button>
              )}
              <button type="submit" disabled={isSaving} className="adm-btn-orange">
                <Save size={14} />
                <span>{isSaving ? "Saving..." : "Save Destination"}</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
