"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import {
  FolderPlus,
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

function calcSeoScore(cat) {
  let score = 50;
  if (cat.metaTitle) score += 18;
  if (cat.metaDiscription) score += 18;
  if (cat.metaKeywords) score += 14;
  return Math.min(100, score);
}

function countFaqs(cat) {
  if (!cat?.subcategoryFAQ) return 0;
  try {
    const parsed = JSON.parse(cat.subcategoryFAQ);
    return Array.isArray(parsed) ? parsed.filter((f) => f.question || f.answer).length : 0;
  } catch {
    return cat.subcategoryFAQ.trim() ? 1 : 0;
  }
}

export default function AdminCategoriesListPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.getCategories();
      if (res.success && Array.isArray(res.data)) {
        setCategories(res.data);
      }
    } catch (err) {
      console.error("Failed to load categories", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => {
      const hay = `${c.categoryName || ""} ${c.Slug || ""} ${c.headline || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [categories, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleClone = async (cat) => {
    try {
      const suffix = Math.floor(100 + Math.random() * 900);
      const payload = {
        categoryName: `${cat.categoryName} Copy`,
        Slug: `${cat.Slug || slugify(cat.categoryName)}-${suffix}`,
        image: cat.image || "/images/kashmir/dal-lake-hero.png",
        headline: cat.headline || "",
        detail: cat.detail || "",
        subcategoryFAQ: cat.subcategoryFAQ || "",
        metaTitle: cat.metaTitle || "",
        metaDiscription: cat.metaDiscription || "",
        metaKeywords: cat.metaKeywords || "",
      };
      const res = await api.createCategory(payload);
      if (res.success && res.data) {
        await loadData();
        showToast("Category cloned successfully.");
      } else {
        showToast(res.message || "Failed to clone category", "error");
      }
    } catch {
      showToast("Error cloning category", "error");
    }
  };

  const handleDelete = async (cat) => {
    if (!confirm(`Delete category "${cat.categoryName}"?`)) return;
    try {
      const res = await api.deleteCategory(cat._id);
      if (res.success) {
        setCategories((prev) => prev.filter((c) => c._id !== cat._id));
        showToast("Category deleted.");
      } else {
        showToast(res.message || "Delete failed", "error");
      }
    } catch {
      showToast("Error deleting category", "error");
    }
  };

  const startIdx = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(filtered.length, safePage * PAGE_SIZE);

  return (
    <section className="adm-panel">
      <div className="adm-panel-head">
        <div className="adm-panel-title-group">
          <div className="adm-panel-icon">
            <FolderPlus size={20} />
          </div>
          <div>
            <h1 className="adm-panel-title">Categories Management</h1>
            <p className="adm-panel-sub">Manage Kashmir tour collections, FAQs & SEO.</p>
          </div>
        </div>

        <Link href="/admin/categories/new" className="adm-btn-orange">
          <Plus size={15} /> Add New Category
        </Link>
      </div>

      {toast && <div className={`adm-toast ${toast.type}`}>{toast.msg}</div>}

      <form
        className="adm-filter-row"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
        }}
      >
        <div className="adm-search-box">
          <Search size={14} />
          <input
            type="text"
            placeholder="Search category name or slug..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <button type="submit" className="adm-btn-blue">
          <Search size={14} /> Search
        </button>
      </form>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>#</th>
              <th style={{ width: "31%" }}>Category</th>
              <th style={{ width: "29%" }}>Headline</th>
              <th style={{ width: "10%", textAlign: "center" }}>FAQs</th>
              <th style={{ width: "10%", textAlign: "center" }}>SEO</th>
              <th style={{ width: 174 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: 32, color: "#64748B" }}>
                  Loading categories...
                </td>
              </tr>
            ) : pageItems.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: 32, color: "#64748B" }}>
                  No categories found.
                </td>
              </tr>
            ) : (
              pageItems.map((cat, idx) => {
                const seo = calcSeoScore(cat);
                const faqCount = countFaqs(cat);
                return (
                  <tr key={cat._id}>
                    <td style={{ fontWeight: 700, color: "#475569" }}>
                      {(safePage - 1) * PAGE_SIZE + idx + 1}
                    </td>
                    <td>
                      <div className="adm-title-cell">
                        <img
                          src={cat.image || "/images/kashmir/dal-lake-hero.png"}
                          alt={cat.categoryName}
                          className="adm-row-thumb"
                        />
                        <div>
                          <div className="adm-title-main">{cat.categoryName}</div>
                          <div className="adm-title-sub">/{cat.Slug}</div>
                        </div>
                      </div>
                    </td>
                    <td>{cat.headline || "Kashmir Tour Collection"}</td>
                    <td style={{ textAlign: "center" }}>
                      <span className="adm-badge adm-badge-cat">
                        {faqCount} {faqCount === 1 ? "FAQ" : "FAQs"}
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
                          href={`/Holiday_Category/category?q=${encodeURIComponent(cat.Slug || "")}`}
                          target="_blank"
                          className="adm-icon-btn"
                          title="View Live Category Page"
                        >
                          <Eye size={14} />
                        </Link>
                        <Link
                          href={`/admin/categories/${cat._id}`}
                          className="adm-icon-btn"
                          title="Edit Category"
                        >
                          <SquarePen size={14} />
                        </Link>
                        <button
                          type="button"
                          className="adm-icon-btn"
                          title="Clone Category"
                          onClick={() => handleClone(cat)}
                        >
                          <Copy size={14} />
                        </button>
                        <button
                          type="button"
                          className="adm-icon-btn danger"
                          title="Delete Category"
                          onClick={() => handleDelete(cat)}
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
          Showing {startIdx} – {endIdx} of {filtered.length} categories
        </div>
        <div className="adm-pagination">
          <button
            type="button"
            className="adm-page-btn"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft size={14} />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              type="button"
              className={`adm-page-btn ${safePage === num ? "active" : ""}`}
              onClick={() => setPage(num)}
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            className="adm-page-btn"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
