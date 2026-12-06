"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import {
  LayoutGrid,
  Phone,
  Mail,
  MapPin,
  Globe,
  Link2,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  Share2,
  Eye,
} from "lucide-react";

const DEFAULT_SETTINGS = {
  brandTagline: "Your Travel Partner for Jammu and Kashmir",
  phone: "+91 96 2228 9696",
  whatsappNumber: "919622289696",
  email: "support@maximtrip.in",
  address: "Srinagar, Jammu & Kashmir",
  copyrightText: "Copyright Maximtrip 2026. All Rights Reserved.",
  usefulLinks: [
    { label: "About Us", href: "/Pages/page?q=about-us", actionType: "link", enquiryTitle: "" },
    { label: "Kashmir Travel Guide", href: "/allBlogs/blog", actionType: "link", enquiryTitle: "" },
    { label: "Terms & Conditions", href: "/Pages/page?q=terms-and-conditions", actionType: "link", enquiryTitle: "" },
    { label: "Privacy Policy", href: "/Pages/page?q=privacy-policy", actionType: "link", enquiryTitle: "" },
  ],
  travelServices: [
    { label: "Flight Booking", href: "#", actionType: "enquiry", enquiryTitle: "Flight Booking Enquiry" },
    { label: "Holiday Packages", href: "/Holiday_Category/category?q=kashmir-tour-packages", actionType: "link", enquiryTitle: "" },
    { label: "Hotel Booking", href: "#", actionType: "enquiry", enquiryTitle: "Hotel Booking Enquiry" },
    { label: "Travel Assistance", href: "#", actionType: "enquiry", enquiryTitle: "24x7 Travel Assistance" },
  ],
  socialLinks: {
    facebook: "https://www.facebook.com",
    instagram: "https://www.instagram.com",
    youtube: "https://www.youtube.com",
    linkedin: "https://www.linkedin.com",
  },
};

export default function AdminFooterPage() {
  const [activeTab, setActiveTab] = useState("brand");
  const [formData, setFormData] = useState(DEFAULT_SETTINGS);
  const [savedSnapshot, setSavedSnapshot] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await api.getSettings();
      if (res.success && res.data) {
        const merged = {
          ...DEFAULT_SETTINGS,
          ...res.data,
          usefulLinks:
            Array.isArray(res.data.usefulLinks) && res.data.usefulLinks.length > 0
              ? res.data.usefulLinks
              : DEFAULT_SETTINGS.usefulLinks,
          travelServices:
            Array.isArray(res.data.travelServices) && res.data.travelServices.length > 0
              ? res.data.travelServices
              : DEFAULT_SETTINGS.travelServices,
          socialLinks: {
            ...DEFAULT_SETTINGS.socialLinks,
            ...(res.data.socialLinks || {}),
          },
        };
        setFormData(merged);
        setSavedSnapshot(merged);
      }
    } catch (err) {
      console.error("Failed to fetch site settings", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const updateLinkRow = (groupKey, index, field, value) => {
    setFormData((prev) => {
      const next = [...prev[groupKey]];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, [groupKey]: next };
    });
  };

  const addLinkRow = (groupKey) => {
    setFormData((prev) => ({
      ...prev,
      [groupKey]: [
        ...prev[groupKey],
        {
          label: "",
          href: groupKey === "usefulLinks" ? "/Pages/page?q=" : "#",
          actionType: groupKey === "usefulLinks" ? "link" : "enquiry",
          enquiryTitle: groupKey === "usefulLinks" ? "" : "Holiday Assistance Enquiry",
        },
      ],
    }));
  };

  const removeLinkRow = (groupKey, index) => {
    setFormData((prev) => ({
      ...prev,
      [groupKey]: prev[groupKey].filter((_, idx) => idx !== index),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...formData,
        usefulLinks: formData.usefulLinks.filter((r) => r.label && r.label.trim()),
        travelServices: formData.travelServices.filter((r) => r.label && r.label.trim()),
      };
      const res = await api.updateSettings(payload);
      if (res.success && res.data) {
        setSavedSnapshot(payload);
        showToast("Footer contents saved & synced to live website!");
      } else {
        showToast(res.message || "Failed to save footer contents", "error");
      }
    } catch {
      showToast("Error saving footer contents", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="adm-panel">
      <form onSubmit={handleSave}>
        <div className="adm-panel-head">
          <div className="adm-panel-title-group">
            <div className="adm-panel-icon">
              <LayoutGrid size={20} />
            </div>
            <div>
              <h1 className="adm-panel-title">Footer Contents</h1>
              <p className="adm-panel-sub">
                Update website footer tagline, contact info, navigation links, services and copyright.
              </p>
            </div>
          </div>
        </div>

        {toast && <div className={`adm-toast ${toast.type}`}>{toast.msg}</div>}

        <div className="adm-editor-split-v">
          <aside className="adm-tabs-v">
            <button
              type="button"
              className={`adm-tab-v-pill ${activeTab === "brand" ? "active" : ""}`}
              onClick={() => setActiveTab("brand")}
            >
              <Phone size={15} /> Brand & Contact
            </button>
            <button
              type="button"
              className={`adm-tab-v-pill ${activeTab === "useful" ? "active" : ""}`}
              onClick={() => setActiveTab("useful")}
            >
              <Link2 size={15} /> Useful Links
            </button>
            <button
              type="button"
              className={`adm-tab-v-pill ${activeTab === "services" ? "active" : ""}`}
              onClick={() => setActiveTab("services")}
            >
              <Globe size={15} /> Travel Services
            </button>
            <button
              type="button"
              className={`adm-tab-v-pill ${activeTab === "social" ? "active" : ""}`}
              onClick={() => setActiveTab("social")}
            >
              <Share2 size={15} /> Social Profiles
            </button>
            {/* <button
              type="button"
              className={`adm-tab-v-pill ${activeTab === "preview" ? "active" : ""}`}
              onClick={() => setActiveTab("preview")}
            >
              <Eye size={15} /> Footer Preview
            </button> */}
          </aside>

          <div>
            {activeTab === "brand" && (
              <div className="adm-form-strip-card">
                <div className="adm-form-strip-head">
                  <Phone size={16} />
                  <span>Brand & Contact Details</span>
                </div>
                <div className="adm-form-strip-body" style={{ display: "grid", gap: 12 }}>
                  <div>
                    <label className="adm-field-label">
                      Brand Tagline <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      className="adm-input"
                      value={formData.brandTagline}
                      onChange={(e) => setFormData((f) => ({ ...f, brandTagline: e.target.value }))}
                    />
                  </div>

                  <div className="adm-grid-2">
                    <div>
                      <label className="adm-field-label">
                        Support Phone <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        className="adm-input"
                        value={formData.phone}
                        onChange={(e) => setFormData((f) => ({ ...f, phone: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="adm-field-label">WhatsApp Number (digits only)</label>
                      <input
                        type="text"
                        className="adm-input"
                        placeholder="919622289696"
                        value={formData.whatsappNumber}
                        onChange={(e) => setFormData((f) => ({ ...f, whatsappNumber: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="adm-grid-2">
                    <div>
                      <label className="adm-field-label">
                        Support Email <span className="req">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        className="adm-input"
                        value={formData.email}
                        onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="adm-field-label">Office Location / Address</label>
                      <input
                        type="text"
                        className="adm-input"
                        value={formData.address}
                        onChange={(e) => setFormData((f) => ({ ...f, address: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="adm-field-label">Copyright Bar Text</label>
                    <input
                      type="text"
                      className="adm-input"
                      value={formData.copyrightText}
                      onChange={(e) => setFormData((f) => ({ ...f, copyrightText: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "social" && (
              <div className="adm-form-strip-card">
                <div className="adm-form-strip-head">
                  <Share2 size={16} />
                  <span>Social Media Links</span>
                </div>
                <div className="adm-form-strip-body" style={{ display: "grid", gap: 12 }}>
                  <div className="adm-grid-2">
                    <div>
                      <label className="adm-field-label">Facebook URL</label>
                      <input
                        type="url"
                        className="adm-input"
                        value={formData.socialLinks.facebook || ""}
                        onChange={(e) =>
                          setFormData((f) => ({
                            ...f,
                            socialLinks: { ...f.socialLinks, facebook: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="adm-field-label">Instagram URL</label>
                      <input
                        type="url"
                        className="adm-input"
                        value={formData.socialLinks.instagram || ""}
                        onChange={(e) =>
                          setFormData((f) => ({
                            ...f,
                            socialLinks: { ...f.socialLinks, instagram: e.target.value },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="adm-grid-2">
                    <div>
                      <label className="adm-field-label">YouTube URL</label>
                      <input
                        type="url"
                        className="adm-input"
                        value={formData.socialLinks.youtube || ""}
                        onChange={(e) =>
                          setFormData((f) => ({
                            ...f,
                            socialLinks: { ...f.socialLinks, youtube: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="adm-field-label">LinkedIn URL</label>
                      <input
                        type="url"
                        className="adm-input"
                        value={formData.socialLinks.linkedin || ""}
                        onChange={(e) =>
                          setFormData((f) => ({
                            ...f,
                            socialLinks: { ...f.socialLinks, linkedin: e.target.value },
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "useful" && (
              <div className="adm-form-strip-card">
                <div className="adm-form-strip-head" style={{ justifyContent: "space-between" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <Link2 size={16} />
                    <span>Useful Links Column</span>
                  </span>
                  <button
                    type="button"
                    className="adm-btn-outline"
                    style={{ padding: "4px 10px", fontSize: "12px" }}
                    onClick={() => addLinkRow("usefulLinks")}
                  >
                    <Plus size={14} /> Add Link
                  </button>
                </div>
                <div className="adm-form-strip-body" style={{ display: "grid", gap: 8 }}>
                  {formData.usefulLinks.map((row, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 110px 1.25fr 32px",
                        gap: 8,
                        alignItems: "center",
                      }}
                    >
                      <input
                        type="text"
                        className="adm-input"
                        placeholder="Link label"
                        value={row.label}
                        onChange={(e) => updateLinkRow("usefulLinks", idx, "label", e.target.value)}
                      />
                      <select
                        className="adm-input"
                        value={row.actionType || "link"}
                        onChange={(e) =>
                          updateLinkRow("usefulLinks", idx, "actionType", e.target.value)
                        }
                      >
                        <option value="link">Page URL</option>
                        <option value="enquiry">Enquiry</option>
                      </select>
                      {row.actionType === "enquiry" ? (
                        <input
                          type="text"
                          className="adm-input"
                          placeholder="Modal Title"
                          value={row.enquiryTitle || ""}
                          onChange={(e) =>
                            updateLinkRow("usefulLinks", idx, "enquiryTitle", e.target.value)
                          }
                        />
                      ) : (
                        <input
                          type="text"
                          className="adm-input"
                          placeholder="/Pages/page?q=..."
                          value={row.href || ""}
                          onChange={(e) => updateLinkRow("usefulLinks", idx, "href", e.target.value)}
                        />
                      )}
                      <button
                        type="button"
                        className="adm-icon-btn danger"
                        title="Remove Link"
                        onClick={() => removeLinkRow("usefulLinks", idx)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "services" && (
              <div className="adm-form-strip-card">
                <div className="adm-form-strip-head" style={{ justifyContent: "space-between" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <Globe size={16} />
                    <span>Travel Services Column</span>
                  </span>
                  <button
                    type="button"
                    className="adm-btn-outline"
                    style={{ padding: "4px 10px", fontSize: "12px" }}
                    onClick={() => addLinkRow("travelServices")}
                  >
                    <Plus size={14} /> Add Service
                  </button>
                </div>
                <div className="adm-form-strip-body" style={{ display: "grid", gap: 8 }}>
                  {formData.travelServices.map((row, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 110px 1.25fr 32px",
                        gap: 8,
                        alignItems: "center",
                      }}
                    >
                      <input
                        type="text"
                        className="adm-input"
                        placeholder="Service title"
                        value={row.label}
                        onChange={(e) => updateLinkRow("travelServices", idx, "label", e.target.value)}
                      />
                      <select
                        className="adm-input"
                        value={row.actionType || "enquiry"}
                        onChange={(e) =>
                          updateLinkRow("travelServices", idx, "actionType", e.target.value)
                        }
                      >
                        <option value="enquiry">Enquiry</option>
                        <option value="link">Page URL</option>
                      </select>
                      {row.actionType === "enquiry" ? (
                        <input
                          type="text"
                          className="adm-input"
                          placeholder="Modal Title"
                          value={row.enquiryTitle || ""}
                          onChange={(e) =>
                            updateLinkRow("travelServices", idx, "enquiryTitle", e.target.value)
                          }
                        />
                      ) : (
                        <input
                          type="text"
                          className="adm-input"
                          placeholder="/Holiday_Category/..."
                          value={row.href || ""}
                          onChange={(e) => updateLinkRow("travelServices", idx, "href", e.target.value)}
                        />
                      )}
                      <button
                        type="button"
                        className="adm-icon-btn danger"
                        title="Remove Service"
                        onClick={() => removeLinkRow("travelServices", idx)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "preview" && (
              <div className="adm-form-strip-card">
                <div className="adm-form-strip-head">
                  <Eye size={16} />
                  <span>Live Footer Preview</span>
                </div>
                <div className="adm-form-strip-body">
                  <div
                    style={{
                      background: "#0B2545",
                      color: "#E2E8F0",
                      borderRadius: 12,
                      padding: "16px 18px",
                      fontSize: 12.5,
                    }}
                  >
                    <div style={{ fontWeight: 800, color: "#FFFFFF", fontSize: 15, marginBottom: 4 }}>
                      Maximtrip — Live Footer Preview
                    </div>
                    <div style={{ color: "#93C5FD", marginBottom: 10 }}>{formData.brandTagline}</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, color: "#CBD5E1" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                        <Phone size={13} /> {formData.phone}
                      </span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                        <Mail size={13} /> {formData.email}
                      </span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                        <MapPin size={13} /> {formData.address}
                      </span>
                    </div>
                    <div
                      style={{
                        borderTop: "1px solid rgba(255,255,255,0.14)",
                        marginTop: 12,
                        paddingTop: 10,
                        color: "#94A3B8",
                      }}
                    >
                      {formData.copyrightText}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="adm-editor-footer">
          <div className="adm-footer-btns">
            <button
              type="button"
              className="adm-btn-outline"
              onClick={() => setFormData(savedSnapshot)}
              disabled={loading || saving}
            >
              <RotateCcw size={14} /> Reset Changes
            </button>
            <button type="submit" className="adm-btn-orange" disabled={loading || saving}>
              <Save size={15} /> {saving ? "Saving..." : "Save Footer Contents"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
