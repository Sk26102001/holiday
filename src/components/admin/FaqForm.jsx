"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { HelpCircle, ArrowLeft, RotateCcw, Save, Eye } from "lucide-react";

const DEFAULT_CATEGORIES = [
  "Kashmir Travel",
  "Booking & Payments",
  "Honeymoon",
  "Hotels & Houseboats",
  "Transport & Sightseeing",
  "General",
];

const EMPTY_FORM = {
  question: "",
  answer: "",
  category: "Kashmir Travel",
  displayOrder: 1,
  status: "Active",
};

export default function FaqForm({ faqId = null }) {
  const router = useRouter();
  const isEditing = Boolean(faqId);

  const [activeTab, setActiveTab] = useState("details");
  const [faqs, setFaqs] = useState([]);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await api.getFaqs();
        const list = res.success && Array.isArray(res.data) ? res.data : [];
        if (active) setFaqs(list);

        if (faqId) {
          const item = list.find((f) => f._id === faqId);
          if (active && item) {
            setFormData({
              question: item.question || "",
              answer: item.answer || "",
              category: item.category || "Kashmir Travel",
              displayOrder: item.displayOrder ?? 1,
              status: item.status || "Active",
            });
          } else if (active) {
            showToast("FAQ item not found.", "error");
          }
        } else if (active) {
          setFormData((prev) => ({ ...prev, displayOrder: list.length + 1 }));
        }
      } catch (err) {
        console.error("Failed to load FAQ:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [faqId]);

  const categories = useMemo(() => {
    const set = new Set(DEFAULT_CATEGORIES);
    faqs.forEach((f) => {
      if (f.category) set.add(f.category);
    });
    return Array.from(set);
  }, [faqs]);

  const handleReset = () => {
    setFormData({ ...EMPTY_FORM, displayOrder: faqs.length + 1 });
    setActiveTab("details");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.question.trim() || !formData.answer.trim()) {
      showToast("Question and Answer are required.", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...formData,
        question: formData.question.trim(),
        answer: formData.answer.trim(),
        displayOrder: Number(formData.displayOrder) || 1,
      };
      const res = isEditing
        ? await api.updateFaq(faqId, payload)
        : await api.createFaq(payload);

      if (res.success) {
        showToast(isEditing ? "FAQ updated successfully!" : "New FAQ created successfully!");
        setTimeout(() => {
          router.push("/admin/faqs");
        }, 700);
      } else {
        showToast(res.message || "Failed to save FAQ", "error");
      }
    } catch {
      showToast("Error saving FAQ", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="adm-panel">
      <div className="adm-panel-head">
        <div className="adm-panel-title-group">
          <div className="adm-panel-icon">
            <HelpCircle size={20} />
          </div>
          <div>
            <h1 className="adm-panel-title">{isEditing ? "Edit FAQ" : "Add / Edit FAQ"}</h1>
            <p className="adm-panel-sub">
              Active FAQs automatically display on the Kashmir homepage FAQ section.
            </p>
          </div>
        </div>

        <Link href="/admin/faqs" className="adm-btn-outline">
          <ArrowLeft size={14} />
          <span>Back to FAQ List</span>
        </Link>
      </div>

      {toast && <div className={`adm-toast ${toast.type}`}>{toast.msg}</div>}

      {loading ? (
        <div style={{ padding: "48px 0", textAlign: "center", color: "#64748B", fontWeight: 600 }}>
          Loading FAQ editor...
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
                <HelpCircle size={15} /> FAQ Details
              </button>
              <button
                type="button"
                className={`adm-tab-v-pill ${activeTab === "preview" ? "active" : ""}`}
                onClick={() => setActiveTab("preview")}
              >
                <Eye size={15} /> Website Preview
              </button>
            </aside>

            <div>
              {activeTab === "details" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <HelpCircle size={16} />
                    <span>FAQ Details</span>
                  </div>
                  <div className="adm-form-strip-body" style={{ display: "grid", gap: 13 }}>
                    <div>
                      <label className="adm-field-label">
                        FAQ Question <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        className="adm-input"
                        placeholder="e.g. What is the best time to visit Kashmir?"
                        value={formData.question}
                        onChange={(e) => setFormData((f) => ({ ...f, question: e.target.value }))}
                      />
                    </div>

                    <div className="adm-grid-3">
                      <div>
                        <label className="adm-field-label">Category</label>
                        <select
                          className="adm-input"
                          value={formData.category}
                          onChange={(e) => setFormData((f) => ({ ...f, category: e.target.value }))}
                        >
                          {categories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="adm-field-label">Display Order</label>
                        <input
                          type="number"
                          min={1}
                          className="adm-input"
                          value={formData.displayOrder}
                          onChange={(e) =>
                            setFormData((f) => ({ ...f, displayOrder: e.target.value }))
                          }
                        />
                      </div>

                      <div>
                        <label className="adm-field-label">
                          Status <span className="req">*</span>
                        </label>
                        <select
                          className="adm-input"
                          value={formData.status}
                          onChange={(e) => setFormData((f) => ({ ...f, status: e.target.value }))}
                        >
                          <option value="Active">Active (Published)</option>
                          <option value="Draft">Draft</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="adm-field-label">
                        FAQ Answer <span className="req">*</span>
                      </label>
                      <textarea
                        rows={6}
                        required
                        className="adm-textarea"
                        placeholder="Write a clear, helpful answer for travelers..."
                        value={formData.answer}
                        onChange={(e) => setFormData((f) => ({ ...f, answer: e.target.value }))}
                      />
                      <div className="adm-char-count">{formData.answer.length} characters</div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "preview" && (
                <div className="adm-form-strip-card">
                  <div className="adm-form-strip-head">
                    <Eye size={16} />
                    <span>Website Accordion Preview</span>
                  </div>
                  <div className="adm-form-strip-body">
                    <div
                      style={{
                        background: "#F8FAFC",
                        border: "1px solid #DCE7F7",
                        borderRadius: 10,
                        padding: "14px 16px",
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 800,
                          fontSize: 15,
                          color: "#0F172A",
                          marginBottom: 8,
                        }}
                      >
                        {formData.question || "Your FAQ question will appear here"}
                      </div>
                      <div style={{ fontSize: 13.5, color: "#475569", lineHeight: 1.6 }}>
                        {formData.answer || "Your detailed travel answer will preview here."}
                      </div>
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
                <Save size={15} /> {saving ? "Saving..." : isEditing ? "Update FAQ" : "Save FAQ"}
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
