"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import ImageUpload from "@/components/admin/ImageUpload";
import RichTextField from "@/components/admin/RichTextField";
import SeoSettingsSection from "@/components/admin/SeoSettingsSection";
import {
  FolderPlus,
  Plus,
  Trash2,
  ArrowLeft,
  Save,
  RotateCcw,
  CheckCircle2,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  Globe,
} from "lucide-react";

const EMPTY_FORM = {
  categoryName: "",
  Slug: "",
  image: "/images/kashmir/dal-lake-hero.png",
  headline: "",
  detail: "",
  subcategoryFAQ: "",
  metaTitle: "",
  metaDiscription: "",
  metaKeywords: "",
  focusKeyword: "",
  canonicalUrl: "",
  robots: "Index, Follow",
  schemaMarkup: "CollectionPage",
};

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export default function CategoryForm({ categoryId = null }) {
  const router = useRouter();
  const isEditing = Boolean(categoryId);

  const [activeTab, setActiveTab] = useState("details");
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [faqList, setFaqList] = useState([{ question: "", answer: "" }]);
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
      if (!categoryId) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.getCategoryById(categoryId);
        if (active && res?.success && res.data) {
          const cat = res.data;
          let parsedFaqs = [];
          if (cat.subcategoryFAQ) {
            try {
              parsedFaqs = JSON.parse(cat.subcategoryFAQ);
            } catch {
              parsedFaqs = [{ question: "Category FAQs", answer: cat.subcategoryFAQ }];
            }
          }
          if (!Array.isArray(parsedFaqs) || parsedFaqs.length === 0) {
            parsedFaqs = [{ question: "", answer: "" }];
          }
          setFaqList(parsedFaqs);
          setFormData({
            categoryName: cat.categoryName || "",
            Slug: cat.Slug || "",
            image: cat.image || "/images/kashmir/dal-lake-hero.png",
            headline: cat.headline || "",
            detail: cat.detail || "",
            subcategoryFAQ: cat.subcategoryFAQ || "",
            metaTitle: cat.metaTitle || "",
            metaDiscription: cat.metaDiscription || "",
            metaKeywords: cat.metaKeywords || "",
            focusKeyword: cat.focusKeyword || "",
            canonicalUrl: cat.canonicalUrl || "",
            robots: cat.robots || "Index, Follow",
            schemaMarkup: cat.schemaMarkup || "CollectionPage",
          });
        } else if (active) {
          showToast("Category not found.", "error");
        }
      } catch (err) {
        console.error("Failed to load category:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [categoryId]);

  const handleReset = () => {
    setFormData(EMPTY_FORM);
    setFaqList([{ question: "", answer: "" }]);
    setActiveTab("details");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.categoryName.trim()) {
      showToast("Category Name is required.", "error");
      return;
    }

    setSaving(true);
    try {
      const validFaqs = faqList.filter((f) => f.question.trim() || f.answer.trim());
      const payload = {
        ...formData,
        Slug: formData.Slug || slugify(formData.categoryName),
        image: formData.image || "/images/kashmir/dal-lake-hero.png",
        subcategoryFAQ: validFaqs.length > 0 ? JSON.stringify(validFaqs) : "",
      };

      const res = isEditing
        ? await api.updateCategory(categoryId, payload)
        : await api.createCategory(payload);

      if (res.success) {
        showToast(isEditing ? "Category updated!" : "New category created!");
        setTimeout(() => {
          router.push("/admin/categories");
        }, 700);
      } else {
        showToast(res.message || "Error saving category", "error");
      }
    } catch {
      showToast("Network error while saving category", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="adm-panel">
      <div className="adm-panel-head">
        <div className="adm-panel-title-group">
          <div className="adm-panel-icon">
            <FolderPlus size={20} />
          </div>
          <div>
            <h1 className="adm-panel-title">
              {isEditing ? "Edit Category" : "Add / Edit Category"}
            </h1>
            <p className="adm-panel-sub">
              Configure category copy, FAQ items, banner media & SEO.
            </p>
          </div>
        </div>

        <Link href="/admin/categories" className="adm-btn-outline">
          <ArrowLeft size={14} />
          <span>Back to Category List</span>
        </Link>
      </div>

      {toast && <div className={`adm-toast ${toast.type}`}>{toast.msg}</div>}

      {loading ? (
        <div style={{ padding: "48px 0", textAlign: "center", color: "#64748B", fontWeight: 600 }}>
          Loading category editor...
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
                <FileText size={15} /> Category Details
              </button>
              <button
                type="button"
                className={`adm-tab-v-pill ${activeTab === "faqs" ? "active" : ""}`}
                onClick={() => setActiveTab("faqs")}
              >
                <HelpCircle size={15} /> Category FAQs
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
                className={`adm-tab-v-pill ${activeTab === "seo" ? "active" : ""}`}
                onClick={() => setActiveTab("seo")}
              >
                <Globe size={15} /> SEO Settings
              </button>
            </aside>

            <div>
              {activeTab === "details" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <FileText size={16} />
                    <span>Category Details</span>
                  </div>
                  <div className="adm-form-strip-body" style={{ display: "grid", gap: 12 }}>
                  <div className="adm-grid-2">
                    <div>
                      <label className="adm-field-label">
                        Category Name <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        className="adm-input"
                        placeholder="e.g. Kashmir Honeymoon Packages"
                        value={formData.categoryName}
                        onChange={(e) => {
                          const name = e.target.value;
                          setFormData((f) => ({
                            ...f,
                            categoryName: name,
                            Slug: !isEditing ? slugify(name) : f.Slug,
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
                          value={formData.Slug}
                          onChange={(e) =>
                            setFormData((f) => ({ ...f, Slug: slugify(e.target.value) }))
                          }
                        />
                        {formData.Slug && <CheckCircle2 size={15} className="adm-slug-check" />}
                      </div>
                      <div className="adm-slug-preview">
                        https://maximtrip.in/Holiday_Category/category?q={formData.Slug || "slug"}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="adm-field-label">Banner Headline</label>
                    <input
                      type="text"
                      className="adm-input"
                      placeholder="e.g. Romantic Escapes Across Srinagar, Gulmarg & Pahalgam"
                      value={formData.headline}
                      onChange={(e) => setFormData((f) => ({ ...f, headline: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label className="adm-field-label">Category Details & Overview</label>
                    <RichTextField
                      value={formData.detail}
                      onChange={(val) => setFormData((f) => ({ ...f, detail: val }))}
                      placeholder="Describe this Kashmir tour category..."
                      rows={6}
                    />
                  </div>
                  </div>
                </div>
              )}

              {activeTab === "faqs" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <HelpCircle size={16} />
                    <span>Category FAQs</span>
                  </div>
                  <div className="adm-form-strip-body" style={{ display: "grid", gap: 10 }}>
                  <div className="adm-panel-head" style={{ marginBottom: 4 }}>
                    <span className="adm-field-label" style={{ marginBottom: 0 }}>
                      Category-Specific FAQ Items
                    </span>
                    <button
                      type="button"
                      className="adm-btn-outline"
                      onClick={() => setFaqList((prev) => [...prev, { question: "", answer: "" }])}
                    >
                      <Plus size={14} /> Add FAQ
                    </button>
                  </div>

                  {faqList.map((faq, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: "#FFFFFF",
                        border: "1px solid #DCE7F7",
                        borderRadius: 10,
                        padding: 12,
                        display: "grid",
                        gap: 8,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 8,
                        }}
                      >
                        <span style={{ fontSize: 11.5, fontWeight: 700, color: "#0A66E6" }}>
                          FAQ #{idx + 1}
                        </span>
                        <button
                          type="button"
                          className="adm-icon-btn danger"
                          onClick={() =>
                            setFaqList((prev) =>
                              prev.length > 1
                                ? prev.filter((_, i) => i !== idx)
                                : [{ question: "", answer: "" }]
                            )
                          }
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <input
                        type="text"
                        className="adm-input"
                        placeholder="Question..."
                        value={faq.question}
                        onChange={(e) => {
                          const next = [...faqList];
                          next[idx] = { ...next[idx], question: e.target.value };
                          setFaqList(next);
                        }}
                      />
                      <textarea
                        rows={2}
                        className="adm-textarea"
                        placeholder="Answer..."
                        value={faq.answer}
                        onChange={(e) => {
                          const next = [...faqList];
                          next[idx] = { ...next[idx], answer: e.target.value };
                          setFaqList(next);
                        }}
                      />
                    </div>
                  ))}
                  </div>
                </div>
              )}

              {activeTab === "media" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <ImageIcon size={16} />
                    <span>Media Banner</span>
                  </div>
                  <div className="adm-form-strip-body" style={{ display: "grid", gap: 12 }}>
                    <ImageUpload
                      label="Category Cover Banner"
                      value={formData.image}
                      onChange={(url) => setFormData((f) => ({ ...f, image: url }))}
                    />
                    <div>
                      <label className="adm-field-label">Or Paste Image URL</label>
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

              {activeTab === "seo" && (
                <SeoSettingsSection
                  metaTitle={formData.metaTitle}
                  metaDescription={formData.metaDiscription}
                  focusKeyword={formData.focusKeyword}
                  secondaryKeywords={formData.metaKeywords}
                  canonicalUrl={formData.canonicalUrl}
                  robots={formData.robots || "Index, Follow"}
                  schemaMarkup={formData.schemaMarkup || "CollectionPage"}
                  fallbackTitle={formData.categoryName}
                  fallbackDescription={formData.headline}
                  slug={formData.Slug}
                  section="category"
                  previewImage={formData.image}
                  onChange={(field, val) =>
                    setFormData((f) => ({
                      ...f,
                      [field === "metaDescription"
                        ? "metaDiscription"
                        : field === "secondaryKeywords"
                        ? "metaKeywords"
                        : field]: val,
                    }))
                  }
                />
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
                <Save size={15} /> {saving ? "Saving..." : "Save Category"}
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
