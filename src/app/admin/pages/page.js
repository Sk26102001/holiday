"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import {
  FileText,
  Plus,
  Search,
  Eye,
  SquarePen,
  Copy,
  Trash2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const PAGE_SIZE = 10;

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function calcSeoScore(p) {
  let score = 50;
  if (p.metaTitle) score += 18;
  if (p.metaDescription) score += 18;
  if (p.metaKeyword) score += 14;
  return Math.min(100, score);
}

export default function AdminPagesListPage() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [pageNum, setPageNum] = useState(1);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.getPages();
      if (res.success && Array.isArray(res.data)) {
        setPages(res.data);
      }
    } catch (err) {
      console.error("Failed to load pages", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return pages.filter((p) => {
      if (q) {
        const hay = `${p.title || ""} ${p.slug || ""} ${p.shotDescription || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (statusFilter !== "All" && (p.status || "Active") !== statusFilter) return false;
      return true;
    });
  }, [pages, searchTerm, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(pageNum, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleClone = async (p) => {
    try {
      const fullRes = await api.getPageById(p._id);
      const src = fullRes.success && fullRes.data ? fullRes.data : p;
      const suffix = Math.floor(100 + Math.random() * 900);
      const payload = {
        title: `${src.title} Copy`,
        slug: `${src.slug || slugify(src.title)}-${suffix}`,
        shotDescription: src.shotDescription || "",
        description: src.description || "<p>Copied custom page content.</p>",
        image: src.image || "/images/kashmir/dal-lake-hero.png",
        status: "Draft",
        metaTitle: src.metaTitle || "",
        metaKeyword: src.metaKeyword || "",
        metaDescription: src.metaDescription || "",
      };
      const res = await api.createPage(payload);
      if (res.success && res.data) {
        await loadData();
        showToast("Page cloned as Draft.");
      } else {
        showToast(res.message || "Failed to clone page", "error");
      }
    } catch {
      showToast("Error cloning page", "error");
    }
  };

  const handleDelete = async (p) => {
    if (!confirm(`Delete custom page "${p.title}"?`)) return;
    try {
      const res = await api.deletePage(p._id);
      if (res.success) {
        setPages((prev) => prev.filter((item) => item._id !== p._id));
        showToast("Page deleted.");
      } else {
        showToast(res.message || "Delete failed", "error");
      }
    } catch {
      showToast("Error deleting page", "error");
    }
  };

  const statusBadgeClass = (st) => {
    if (st === "Active") return "adm-badge-published";
    if (st === "Draft") return "adm-badge-draft";
    return "adm-badge-inactive";
  };

  const startIdx = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(filtered.length, safePage * PAGE_SIZE);

  return (
    <section className="adm-panel">
      <div className="adm-panel-head">
        <div className="adm-panel-title-group">
          <div className="adm-panel-icon">
            <FileText size={20} />
          </div>
          <div>
            <h1 className="adm-panel-title">Custom Pages</h1>
            <p className="adm-panel-sub">Create and manage About, Policies & Travel Guide pages.</p>
          </div>
        </div>

        <Link href="/admin/pages/new" className="adm-btn-orange">
          <Plus size={15} /> Add New Page
        </Link>
      </div>

      {toast && <div className={`adm-toast ${toast.type}`}>{toast.msg}</div>}

      <form
        className="adm-filter-row"
        onSubmit={(e) => {
          e.preventDefault();
          setPageNum(1);
        }}
      >
        <div className="adm-search-box">
          <Search size={14} />
          <input
            type="text"
            placeholder="Search page title or slug..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPageNum(1);
            }}
          />
        </div>

        <select
          className="adm-select"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPageNum(1);
          }}
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Draft">Draft</option>
          <option value="Inactive">Inactive</option>
        </select>

        <button type="submit" className="adm-btn-blue">
          <Search size={14} /> Search
        </button>
      </form>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>#</th>
              <th style={{ width: "29%" }}>Page Title</th>
              <th style={{ width: "32%" }}>Summary</th>
              <th style={{ width: "11%", textAlign: "center" }}>Status</th>
              <th style={{ width: "10%", textAlign: "center" }}>SEO</th>
              <th style={{ width: 174 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: 32, color: "#64748B" }}>
                  Loading custom pages...
                </td>
              </tr>
            ) : pageItems.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: 32, color: "#64748B" }}>
                  No custom pages found.
                </td>
              </tr>
            ) : (
              pageItems.map((item, idx) => {
                const seo = calcSeoScore(item);
                return (
                  <tr key={item._id}>
                    <td style={{ fontWeight: 700, color: "#475569" }}>
                      {(safePage - 1) * PAGE_SIZE + idx + 1}
                    </td>
                    <td>
                      <div className="adm-title-cell">
                        <img
                          src={item.image || "/images/kashmir/dal-lake-hero.png"}
                          alt={item.title}
                          className="adm-row-thumb"
                        />
                        <div>
                          <div className="adm-title-main">{item.title}</div>
                          <div className="adm-title-sub">/{item.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="adm-title-sub" style={{ fontSize: 12 }}>
                        {item.shotDescription || "CMS informational page"}
                      </div>
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <span className={`adm-badge ${statusBadgeClass(item.status)}`}>
                        {item.status || "Active"}
                      </span>
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <span className="adm-seo-score">
                        <CheckCircle2 size={14} style={{ color: "#16A34A" }} />
                        {seo}%
                      </span>
                    </td>
                    <td>
                      <div className="adm-action-icons">
                        <Link
                          href={`/Pages/page?q=${encodeURIComponent(item.slug || "")}`}
                          target="_blank"
                          className="adm-icon-btn"
                          title="Preview Live Page"
                        >
                          <Eye size={14} />
                        </Link>
                        <Link
                          href={`/admin/pages/${item._id}`}
                          className="adm-icon-btn"
                          title="Edit Page"
                        >
                          <SquarePen size={14} />
                        </Link>
                        <button
                          type="button"
                          className="adm-icon-btn"
                          title="Clone Page"
                          onClick={() => handleClone(item)}
                        >
                          <Copy size={14} />
                        </button>
                        <button
                          type="button"
                          className="adm-icon-btn danger"
                          title="Delete Page"
                          onClick={() => handleDelete(item)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="adm-table-footer">
        <div>
          Showing {startIdx} – {endIdx} of {filtered.length} pages
        </div>
        <div className="adm-pagination">
          <button
            type="button"
            className="adm-page-btn"
            disabled={safePage <= 1}
            onClick={() => setPageNum((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft size={14} />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              type="button"
              className={`adm-page-btn ${safePage === num ? "active" : ""}`}
              onClick={() => setPageNum(num)}
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            className="adm-page-btn"
            disabled={safePage >= totalPages}
            onClick={() => setPageNum((p) => Math.min(totalPages, p + 1))}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
