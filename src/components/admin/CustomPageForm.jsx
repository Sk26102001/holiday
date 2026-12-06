"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import ImageUpload from "@/components/admin/ImageUpload";
import RichTextField from "@/components/admin/RichTextField";
import SeoSettingsSection from "@/components/admin/SeoSettingsSection";
import {
  FileText,
  ArrowLeft,
  Save,
  RotateCcw,
  CheckCircle2,
  Image as ImageIcon,
  Globe,
  Send,
} from "lucide-react";

const EMPTY_FORM = {
  title: "",
  slug: "",
  shotDescription: "",
  description: "",
  image: "/images/kashmir/dal-lake-hero.png",
  status: "Active",
  metaTitle: "",
  metaKeyword: "",
  metaDescription: "",
  focusKeyword: "",
  canonicalUrl: "",
  robots: "Index, Follow",
  schemaMarkup: "WebPage",
};

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export default function CustomPageForm({ pageId = null }) {
  const router = useRouter();
  const isEditing = Boolean(pageId);

  const [activeTab, setActiveTab] = useState("details");
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    let active = true;
    async function init() {
      if (!pageId) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.getPageById(pageId);
        if (active && res?.success && res.data) {
          const full = res.data;
          setFormData({
            title: full.title || "",
            slug: full.slug || "",
            shotDescription: full.shotDescription || "",
            description: full.description || "",
            image: full.image || "/images/kashmir/dal-lake-hero.png",
            status: full.status || "Active",
            metaTitle: full.metaTitle || "",
            metaKeyword: full.metaKeyword || "",
            metaDescription: full.metaDescription || "",
            focusKeyword: full.focusKeyword || "",
            canonicalUrl: full.canonicalUrl || "",
            robots: full.robots || "Index, Follow",
            schemaMarkup: full.schemaMarkup || "WebPage",
          });
        } else if (active) {
          showToast("Custom page not found.", "error");
        }
      } catch (err) {
        console.error("Failed to load page:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [pageId]);

  const handleReset = () => {
    setFormData(EMPTY_FORM);
    setActiveTab("details");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      showToast("Page Title and Content are required.", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...formData,
        slug: formData.slug || slugify(formData.title),
        image: formData.image || "/images/kashmir/dal-lake-hero.png",
      };
      const res = isEditing
        ? await api.updatePage(pageId, payload)
        : await api.createPage(payload);

      if (res.success) {
        showToast(isEditing ? "Page updated successfully!" : "Custom page created!");
        setTimeout(() => {
          router.push("/admin/pages");
        }, 700);
      } else {
        showToast(res.message || "Error saving page", "error");
      }
    } catch {
      showToast("Network error while saving page", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="adm-panel">
      <div className="adm-panel-head">
        <div className="adm-panel-title-group">
          <div className="adm-panel-icon">
            <FileText size={20} />
          </div>
          <div>
            <h1 className="adm-panel-title">
              {isEditing ? "Edit Custom Page" : "Add / Edit Custom Page"}
            </h1>
            <p className="adm-panel-sub">Build page body copy, banner media & SEO metadata.</p>
          </div>
        </div>

        <Link href="/admin/pages" className="adm-btn-outline">
          <ArrowLeft size={14} />
          <span>Back to Page List</span>
        </Link>
      </div>

      {toast && <div className={`adm-toast ${toast.type}`}>{toast.msg}</div>}

      {loading ? (
        <div style={{ padding: "48px 0", textAlign: "center", color: "#64748B", fontWeight: 600 }}>
          Loading custom page editor...
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="adm-editor-split-v">
            <aside className="adm-tabs-v">
              <button
                type="button"
                className={`adm-tab-v-pill ${activeTab === "details" ? "active" : ""}`}
                onClick={() => setActiveTab("details")}
              >
                <FileText size={15} /> Page Details
              </button>
              <button
                type="button"
                className={`adm-tab-v-pill ${activeTab === "seo" ? "active" : ""}`}
                onClick={() => setActiveTab("seo")}
              >
                <Globe size={15} /> SEO Settings
              </button>
              <button
                type="button"
                className={`adm-tab-v-pill ${activeTab === "media" ? "active" : ""}`}
                onClick={() => setActiveTab("media")}
              >
                <ImageIcon size={15} /> Media Banner
              </button>
              <button
                type="button"
                className={`adm-tab-v-pill ${activeTab === "publish" ? "active" : ""}`}
                onClick={() => setActiveTab("publish")}
              >
                <Send size={15} /> Publish
              </button>
            </aside>

            <div>
              {activeTab === "details" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <FileText size={16} />
                    <span>Page Details</span>
                  </div>
                  <div className="adm-form-strip-body" style={{ display: "grid", gap: 12 }}>
                  <div className="adm-grid-2">
                    <div>
                      <label className="adm-field-label">
                        Page Title <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        className="adm-input"
                        placeholder="e.g. About Maximtrip Kashmir"
                        value={formData.title}
                        onChange={(e) => {
                          const t = e.target.value;
                          setFormData((f) => ({
                            ...f,
                            title: t,
                            slug: !isEditing ? slugify(t) : f.slug,
                          }));
                        }}
                      />
                    </div>

                    <div>
                      <label className="adm-field-label">
                        URL Slug <span className="req">*</span>
                      </label>
                      <div className="adm-slug-wrap">
                        <input
                          type="text"
                          required
                          className="adm-input"
                          style={{ paddingRight: 30 }}
                          value={formData.slug}
                          onChange={(e) =>
                            setFormData((f) => ({ ...f, slug: slugify(e.target.value) }))
                          }
                        />
                        {formData.slug && <CheckCircle2 size={15} className="adm-slug-check" />}
                      </div>
                      <div className="adm-slug-preview">
                        https://maximtrip.in/Pages/page?q={formData.slug || "slug"}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="adm-field-label">Short Description (For Summary)</label>
                    <textarea
                      rows={2}
                      maxLength={200}
                      className="adm-textarea"
                      placeholder="Short overview shown at the top of the page..."
                      value={formData.shotDescription}
                      onChange={(e) =>
                        setFormData((f) => ({ ...f, shotDescription: e.target.value }))
                      }
                    />
                    <div className="adm-char-count">
                      {formData.shotDescription.length} / 200 characters
                    </div>
                  </div>

                  <div>
                    <label className="adm-field-label">
                      Page Content <span className="req">*</span>
                    </label>
                    <RichTextField
                      value={formData.description}
                      onChange={(val) => setFormData((f) => ({ ...f, description: val }))}
                      placeholder="Write full formatted page content..."
                      rows={7}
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
                  secondaryKeywords={formData.metaKeyword}
                  canonicalUrl={formData.canonicalUrl}
                  robots={formData.robots || "Index, Follow"}
                  schemaMarkup={formData.schemaMarkup || "WebPage"}
                  fallbackTitle={formData.title}
                  fallbackDescription={formData.shotDescription}
                  slug={formData.slug}
                  section="Pages"
                  previewImage={formData.image}
                  onChange={(field, val) =>
                    setFormData((f) => ({
                      ...f,
                      [field === "secondaryKeywords" ? "metaKeyword" : field]: val,
                    }))
                  }
                />
              )}

              {activeTab === "media" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <ImageIcon size={16} />
                    <span>Media Banner</span>
                  </div>
                  <div className="adm-form-strip-body" style={{ display: "grid", gap: 12 }}>
                    <ImageUpload
                      label="Page Hero Banner Image *"
                      value={formData.image}
                      onChange={(url) => setFormData((f) => ({ ...f, image: url }))}
                    />
                    <div>
                      <label className="adm-field-label">Or Paste Banner Image URL</label>
                      <input
                        type="text"
                        className="adm-input"
                        value={formData.image}
                        onChange={(e) => setFormData((f) => ({ ...f, image: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "publish" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <Send size={16} />
                    <span>Publish Settings</span>
                  </div>
                  <div className="adm-form-strip-body" style={{ display: "grid", gap: 12 }}>
                    <div>
                      <label className="adm-field-label">Page Publication Status</label>
                      <select
                        className="adm-input"
                        value={formData.status}
                        onChange={(e) => setFormData((f) => ({ ...f, status: e.target.value }))}
                      >
                        <option value="Active">Active (Published)</option>
                        <option value="Draft">Draft (Hidden)</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>

                    <div
                      style={{
                        background: "#FFFFFF",
                        border: "1px solid #DCE7F7",
                        borderRadius: 10,
                        padding: 12,
                        fontSize: 12.5,
                        color: "#334155",
                      }}
                    >
                      <div style={{ fontWeight: 700, color: "#0F172A", marginBottom: 4 }}>
                        Live Frontend Route
                      </div>
                      <code style={{ color: "#0A66E6" }}>
                        /Pages/page?q={formData.slug || "your-page-slug"}
                      </code>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="adm-editor-footer">
            <div className="adm-footer-btns">
              {!isEditing && (
                <button type="button" className="adm-btn-outline" onClick={handleReset}>
                  <RotateCcw size={13} /> Reset
                </button>
              )}
              <button type="submit" disabled={saving} className="adm-btn-orange">
                <Save size={15} /> {saving ? "Saving..." : "Save Page"}
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
