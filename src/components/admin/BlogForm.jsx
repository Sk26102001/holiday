"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { openDatePicker } from "@/lib/openDatePicker";
import ImageUpload from "@/components/admin/ImageUpload";
import RichTextField from "@/components/admin/RichTextField";
import SeoSettingsSection from "@/components/admin/SeoSettingsSection";
import {
  Pencil,
  ArrowLeft,
  FileText,
  Search,
  Image as ImageIcon,
  CheckCircle2,
  RotateCcw,
  Save,
} from "lucide-react";

const createEmptyBlog = () => ({
  title: "",
  slug: "",
  category: "Kashmir",
  tags: ["Kashmir Travel", "Kashmir Weather"],
  shotDescription: "",
  description: "",
  image: "/images/Travelblog/3img.png",
  status: "Active",
  date: new Date().toISOString().split("T")[0],
  metaTitle: "",
  metaDescription: "",
  metaKeyword: "",
  focusKeyword: "",
  canonicalUrl: "",
  robots: "Index, Follow",
  schemaMarkup: "BlogPosting",
});

function computeSeoPercent(item) {
  let score = 45;
  if (item.slug?.length > 4) score += 15;
  if (item.shotDescription?.length > 25) score += 10;
  if (item.metaTitle?.length > 10) score += 10;
  if (item.metaDescription?.length > 30) score += 10;
  if (item.metaKeyword || item.focusKeyword || (item.tags || []).length > 0) score += 10;
  return Math.min(100, score);
}

export default function BlogForm({ blogId = null }) {
  const router = useRouter();
  const isEditing = Boolean(blogId);

  const [blogs, setBlogs] = useState([]);
  const [editorTab, setEditorTab] = useState("details");
  const [formData, setFormData] = useState(createEmptyBlog());
  const [tagDraft, setTagDraft] = useState("");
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
        const listRes = await api.getBlogs();
        if (active && listRes?.success && Array.isArray(listRes.data)) {
          setBlogs(listRes.data);
        }

        if (blogId) {
          const res = await api.getBlogById(blogId);
          if (active && res?.success && res.data) {
            const full = res.data;
            setFormData({
              ...createEmptyBlog(),
              ...full,
              category: full.category || "Kashmir",
              tags:
                Array.isArray(full.tags) && full.tags.length > 0
                  ? full.tags
                  : full.metaKeyword
                  ? full.metaKeyword.split(",").map((s) => s.trim()).filter(Boolean)
                  : [],
              date: full.date
                ? new Date(full.date).toISOString().split("T")[0]
                : new Date().toISOString().split("T")[0],
            });
          } else if (active) {
            showToast("error", "Blog post not found.");
          }
        }
      } catch (err) {
        console.error("Failed to load blog:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [blogId]);

  const uniqueCategories = useMemo(
    () => [
      ...new Set([
        "Kashmir",
        "Srinagar",
        "Travel Guide",
        "Gulmarg",
        "Holiday Packages",
        ...blogs.map((b) => b.category).filter(Boolean),
      ]),
    ],
    [blogs]
  );

  const handleReset = () => {
    setEditorTab("details");
    setFormData(createEmptyBlog());
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        metaKeyword:
          formData.metaKeyword && formData.metaKeyword.trim()
            ? formData.metaKeyword
            : Array.isArray(formData.tags)
            ? formData.tags.join(", ")
            : "",
      };
      const res = isEditing
        ? await api.updateBlog(blogId, payload)
        : await api.createBlog(payload);
      if (res.success) {
        showToast("success", isEditing ? "Blog updated successfully." : "Blog created successfully.");
        setTimeout(() => {
          router.push("/admin/blogs");
        }, 700);
      } else {
        showToast("error", res.message || res.error || "Failed to save blog.");
      }
    } catch {
      showToast("error", "Error saving blog.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="adm-panel">
      <div className="adm-panel-head">
        <div className="adm-panel-title-group">
          <div className="adm-panel-icon">
            <Pencil size={19} />
          </div>
          <div>
            <h1 className="adm-panel-title">Add / Edit Blog</h1>
            <p className="adm-panel-sub">
              Create a new travel blog or update an existing blog with full details and SEO.
            </p>
          </div>
        </div>

        <Link href="/admin/blogs" className="adm-btn-outline">
          <ArrowLeft size={14} />
          <span>Back to Blog List</span>
        </Link>
      </div>

      {toast && <div className={`adm-toast ${toast.type}`}>{toast.text}</div>}

      {loading ? (
        <div style={{ padding: "48px 0", textAlign: "center", color: "#64748B", fontWeight: 600 }}>
          Loading blog editor...
        </div>
      ) : (
        <form onSubmit={handleSave}>
          <div className="adm-editor-split-v">
            {/* Vertical Left Tabs */}
            <div className="adm-tabs-v">
              {[
                { key: "details", label: "Blog Details", icon: FileText },
                { key: "seo", label: "SEO Settings", icon: Search },
                { key: "media", label: "Media", icon: ImageIcon },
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

            {/* Right Tab Content */}
            <div>
              {editorTab === "details" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <FileText size={16} />
                    <span>Blog Details</span>
                  </div>
                  <div className="adm-form-strip-body" style={{ display: "flex", flexDirection: "column", gap: "11px" }}>
                  <div className="adm-grid-2">
                    <div>
                      <label className="adm-field-label">
                        Blog Title <span className="req">*</span>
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
                            const prevAuto = prev.title ? `${prev.title} | Maximtrip Blog` : "";
                            const nextAuto = val ? `${val} | Maximtrip Blog` : "";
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
                        placeholder="Best Time to Visit Kashmir"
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

                  <div className="adm-grid-2">
                    <div>
                      <label className="adm-field-label">
                        Category <span className="req">*</span>
                      </label>
                      <select
                        className="adm-select"
                        style={{ width: "100%" }}
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      >
                        {uniqueCategories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="adm-field-label">Tags / Keywords</label>
                      <div className="adm-tags-wrap">
                        {(formData.tags || []).map((tg, i) => (
                          <span key={i} className="adm-tag-chip">
                            <span>{tg}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  tags: formData.tags.filter((_, idx) => idx !== i),
                                })
                              }
                            >
                              ×
                            </button>
                          </span>
                        ))}
                        <input
                          type="text"
                          className="adm-tags-input"
                          placeholder="+ Add tag (Enter)"
                          value={tagDraft}
                          onChange={(e) => setTagDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && tagDraft.trim()) {
                              e.preventDefault();
                              setFormData({
                                ...formData,
                                tags: [...(formData.tags || []), tagDraft.trim()],
                              });
                              setTagDraft("");
                            }
                          }}
                        />
                      </div>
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
                      placeholder="Find the best time to visit Kashmir, weather details and useful travel tips."
                    />
                    <div className="adm-char-count">
                      {(formData.shotDescription || "").length} / 160 characters
                    </div>
                  </div>

                  <div>
                    <label className="adm-field-label">
                      Blog Content <span className="req">*</span>
                    </label>
                    <RichTextField
                      rows={6}
                      value={formData.description || ""}
                      onChange={(val) => setFormData({ ...formData, description: val })}
                      placeholder="Kashmir is a year-round destination..."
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
                  secondaryKeywords={
                    formData.metaKeyword ||
                    (Array.isArray(formData.tags) ? formData.tags.join(", ") : "")
                  }
                  canonicalUrl={formData.canonicalUrl}
                  robots={formData.robots || "Index, Follow"}
                  schemaMarkup={formData.schemaMarkup || "BlogPosting"}
                  fallbackTitle={formData.title}
                  fallbackDescription={formData.shotDescription}
                  slug={formData.slug}
                  section="blogs"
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
                    <span>Media Banner</span>
                  </div>
                  <div className="adm-form-strip-body">
                    <ImageUpload
                      label="Blog Featured Banner *"
                      value={formData.image}
                      onChange={(url) => setFormData({ ...formData, image: url })}
                    />
                  </div>
                </div>
              )}

              {editorTab === "publish" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <CheckCircle2 size={16} />
                    <span>Publish Settings</span>
                  </div>
                  <div className="adm-form-strip-body adm-grid-2">
                    <div>
                      <label className="adm-field-label">Publish Status</label>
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
                    <div>
                      <label className="adm-field-label">Publish Date</label>
                      <input
                        type="date"
                        className="adm-input"
                        style={{ cursor: "pointer" }}
                        value={formData.date || ""}
                        onClick={(e) => openDatePicker(e.currentTarget)}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      />
                    </div>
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
                <span>{isSaving ? "Saving..." : "Save Blog"}</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
