"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import {
  Briefcase,
  Plus,
  Search,
  Eye,
  Pencil,
  Copy,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const PAGE_SIZE = 8;

export default function AdminPackagesListPage() {
  const [packages, setPackages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState(null);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [pkgsRes, catsRes] = await Promise.all([
        api.getPackages({ all: true, limit: 100 }),
        api.getCategories(),
      ]);
      const catList = catsRes.success && Array.isArray(catsRes.data) ? catsRes.data : [];
      setCategories(catList);
      if (pkgsRes.success && Array.isArray(pkgsRes.data)) {
        setPackages(pkgsRes.data);
      }
    } catch (err) {
      console.error("Failed to load packages:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDuplicate = async (pkg) => {
    let full = pkg;
    try {
      const res = await api.getPackageById(pkg._id);
      if (res?.success && res.data) full = res.data;
    } catch {
      // ignore
    }
    const clone = { ...full };
    delete clone._id;
    delete clone.createdAt;
    delete clone.updatedAt;
    delete clone.__v;
    clone.headline = `${full.headline} (Copy)`;
    clone.slug = `${full.slug}-copy-${Date.now().toString().slice(-4)}`;
    clone.isActive = false;
    try {
      const res = await api.createPackage(clone);
      if (res.success) {
        showToast("success", "Package duplicated as Draft.");
        await loadData();
      } else {
        showToast("error", res.message || "Could not duplicate package.");
      }
    } catch {
      showToast("error", "Error duplicating package.");
    }
  };

  const handleDelete = async (pkg) => {
    if (!confirm(`Delete "${pkg.headline}"?`)) return;
    try {
      const res = await api.deletePackage(pkg._id);
      if (res.success) {
        setPackages((prev) => prev.filter((p) => p._id !== pkg._id));
        showToast("success", "Package deleted.");
      } else {
        showToast("error", res.message || "Delete failed.");
      }
    } catch {
      showToast("error", "Delete failed.");
    }
  };

  const filtered = useMemo(() => {
    return packages.filter((p) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        (p.headline || "").toLowerCase().includes(q) ||
        (p.location || "").toLowerCase().includes(q) ||
        (p.slug || "").toLowerCase().includes(q);
      const matchCat = !categoryFilter || p.packageCategory === categoryFilter;
      const matchStatus =
        statusFilter === "ALL"
          ? true
          : statusFilter === "Published"
            ? p.isActive !== false
            : p.isActive === false;
      return matchSearch && matchCat && matchStatus;
    });
  }, [packages, searchQuery, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <section className="adm-panel">
      <div className="adm-panel-head">
        <div className="adm-panel-title-group">
          <div className="adm-panel-icon">
            <Briefcase size={20} />
          </div>
          <div>
            <h1 className="adm-panel-title">Holiday Packages</h1>
            <p className="adm-panel-sub">Manage, edit, delete and SEO for all holiday packages.</p>
          </div>
        </div>

        <Link href="/admin/packages/new" className="adm-btn-orange">
          <Plus size={16} strokeWidth={2.5} />
          <span>Add New Package</span>
        </Link>
      </div>

      {toast && <div className={`adm-toast ${toast.type}`}>{toast.text}</div>}

      {/* Filter Bar */}
      <form
        className="adm-filter-row"
        onSubmit={(e) => {
          e.preventDefault();
          setSearchQuery(searchInput);
          setPage(1);
        }}
      >
        <div className="adm-search-box">
          <Search size={15} />
          <input
            type="text"
            placeholder="Search package name..."
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setSearchQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          className="adm-select"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id || c.Slug} value={c.categoryName}>
              {c.categoryName}
            </option>
          ))}
        </select>

        <select
          className="adm-select"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="ALL">All Status</option>
          <option value="Published">Published</option>
          <option value="Draft">Draft</option>
        </select>

        <button type="submit" className="adm-btn-blue">
          <Search size={14} />
          <span>Search</span>
        </button>
      </form>

      {/* Full-Width Packages Table */}
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>#</th>
              <th style={{ width: "33%" }}>Package Name</th>
              <th style={{ width: "20%" }}>Category</th>
              <th style={{ width: "12%", textAlign: "center" }}>Duration</th>
              <th style={{ width: "12%", textAlign: "center" }}>Price (From)</th>
              <th style={{ width: "11%", textAlign: "center" }}>Status</th>
              <th style={{ width: 174 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "36px", color: "#64748B" }}>
                  Loading packages...
                </td>
              </tr>
            ) : pagedRows.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "36px", color: "#64748B" }}>
                  No matching packages found.
                </td>
              </tr>
            ) : (
              pagedRows.map((pkg, idx) => {
                const rowNum = (safePage - 1) * PAGE_SIZE + idx + 1;
                const shortCat = (pkg.packageCategory || "Kashmir").replace(/\s*Tour Packages/i, "");
                const isPublished = pkg.isActive !== false;
                return (
                  <tr key={pkg._id || pkg.slug}>
                    <td style={{ fontWeight: 700, color: "#475569" }}>{rowNum}</td>
                    <td>
                      <div className="adm-title-cell">
                        <img
                          src={pkg.featureImage || "/images/packages/pkg-kashmir-holiday.jpg"}
                          alt={pkg.headline}
                          className="adm-row-thumb"
                        />
                        <div>
                          <div className="adm-title-main">{pkg.headline}</div>
                          <div className="adm-title-sub">{pkg.location || "Kashmir"}</div>
                        </div>
                      </div>
                    </td>
                    <td>{shortCat}</td>
                    <td style={{ whiteSpace: "nowrap", textAlign: "center" }}>
                      {(pkg.days || "4N / 5D")
                        .replace(/Nights\s*[•/]\s*/i, "N / ")
                        .replace(/\s*Days?/i, "D")}
                    </td>
                    <td style={{ fontWeight: 700, whiteSpace: "nowrap", textAlign: "center" }}>
                      ₹ {Number(pkg.bestPrice || 0).toLocaleString("en-IN")}
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <span className={`adm-badge ${isPublished ? "adm-badge-published" : "adm-badge-draft"}`}>
                        {isPublished ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td>
                      <div className="adm-action-icons">
                        <Link
                          href={`/Holiday_Packages/package?q=${pkg.slug}`}
                          target="_blank"
                          className="adm-icon-btn"
                          title="Preview Package"
                        >
                          <Eye size={14} />
                        </Link>
                        <Link
                          href={`/admin/packages/${pkg._id}`}
                          className="adm-icon-btn"
                          title="Edit Package"
                        >
                          <Pencil size={14} />
                        </Link>
                        <button
                          type="button"
                          className="adm-icon-btn"
                          title="Duplicate Package"
                          onClick={() => handleDuplicate(pkg)}
                        >
                          <Copy size={14} />
                        </button>
                        <button
                          type="button"
                          className="adm-icon-btn danger"
                          title="Delete Package"
                          onClick={() => handleDelete(pkg)}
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

      {/* Pagination */}
      <div className="adm-table-footer">
        <span>
          Showing {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1} –{" "}
          {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} packages
        </span>
        <div className="adm-pagination">
          <button
            type="button"
            className="adm-page-btn"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage === 1}
          >
            <ChevronLeft size={14} />
          </button>
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              type="button"
              className={`adm-page-btn ${safePage === i + 1 ? "active" : ""}`}
              onClick={() => setPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button
            type="button"
            className="adm-page-btn"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage === totalPages}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
