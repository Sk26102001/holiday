"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import {
  MapPin,
  Plus,
  Search,
  Eye,
  Pencil,
  Copy,
  Trash2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const PAGE_SIZE = 8;

function computeSeoPercent(item) {
  let score = 50;
  if (item.slug?.length > 2) score += 15;
  if (item.shotDescription?.length > 12) score += 10;
  if (item.metaTitle?.length > 10) score += 10;
  if (item.metaDescription?.length > 20) score += 10;
  if (item.focusKeyword || item.metaKeyword) score += 5;
  return Math.min(100, score);
}

export default function AdminDestinationsListPage() {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState(null);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const loadDestinations = async () => {
    setLoading(true);
    try {
      const res = await api.getDestinations();
      if (res.success && Array.isArray(res.data)) {
        setDestinations(res.data);
      }
    } catch (err) {
      console.error("Failed to load destinations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDestinations();
  }, []);

  const handleDuplicate = async (dest) => {
    let full = dest;
    try {
      const res = await api.getDestinationById(dest._id);
      if (res?.success && res.data) full = res.data;
    } catch {
      // fallback
    }
    const clone = { ...full };
    delete clone._id;
    delete clone.createdAt;
    delete clone.updatedAt;
    delete clone.__v;
    clone.title = `${full.title} (Copy)`;
    clone.slug = `${full.slug}-copy-${Date.now().toString().slice(-4)}`;
    clone.status = "Draft";
    try {
      const res = await api.createDestination(clone);
      if (res.success) {
        showToast("success", "Destination duplicated as Draft.");
        await loadDestinations();
      }
    } catch {
      showToast("error", "Could not duplicate destination.");
    }
  };

  const handleDelete = async (dest) => {
    if (!confirm(`Delete "${dest.title}"?`)) return;
    try {
      const res = await api.deleteDestination(dest._id);
      if (res.success) {
        setDestinations((prev) => prev.filter((d) => d._id !== dest._id));
        showToast("success", "Destination deleted.");
      }
    } catch {
      showToast("error", "Failed to delete destination.");
    }
  };

  const uniqueRegions = useMemo(
    () => [
      ...new Set([
        "Jammu & Kashmir",
        "Ladakh",
        ...destinations.map((d) => d.region).filter(Boolean),
      ]),
    ],
    [destinations]
  );

  const filtered = useMemo(() => {
    return destinations.filter((d) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        (d.title || "").toLowerCase().includes(q) ||
        (d.slug || "").toLowerCase().includes(q) ||
        (d.shotDescription || "").toLowerCase().includes(q);
      const matchRegion = !regionFilter || (d.region || "Jammu & Kashmir") === regionFilter;
      const matchStatus = statusFilter === "ALL" || d.status === statusFilter;
      return matchSearch && matchRegion && matchStatus;
    });
  }, [destinations, searchQuery, regionFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <section className="adm-panel">
      <div className="adm-panel-head">
        <div className="adm-panel-title-group">
          <div className="adm-panel-icon">
            <MapPin size={20} />
          </div>
          <div>
            <h1 className="adm-panel-title">Top Destinations</h1>
            <p className="adm-panel-sub">Manage destination pages with details, images and SEO.</p>
          </div>
        </div>

        <Link href="/admin/destinations/new" className="adm-btn-orange">
          <Plus size={16} strokeWidth={2.5} />
          <span>Add New Destination</span>
        </Link>
      </div>

      {toast && <div className={`adm-toast ${toast.type}`}>{toast.text}</div>}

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
            placeholder="Search destination name or keyword..."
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
          value={regionFilter}
          onChange={(e) => {
            setRegionFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Regions</option>
          {uniqueRegions.map((r) => (
            <option key={r} value={r}>
              {r}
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
          <option value="Active">Published</option>
          <option value="Draft">Draft</option>
          <option value="Inactive">Inactive</option>
        </select>

        <button type="submit" className="adm-btn-blue">
          <Search size={14} />
          <span>Search</span>
        </button>
      </form>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>#</th>
              <th style={{ width: "40%" }}>Destination</th>
              <th style={{ width: "18%", textAlign: "center" }}>Region / State</th>
              <th style={{ width: "11%", textAlign: "center" }}>SEO</th>
              <th style={{ width: "13%", textAlign: "center" }}>Status</th>
              <th style={{ width: 174 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "32px", color: "#64748B" }}>
                  Loading destinations...
                </td>
              </tr>
            ) : pagedRows.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "32px", color: "#64748B" }}>
                  No destinations found.
                </td>
              </tr>
            ) : (
              pagedRows.map((dest, idx) => {
                const rowNum = (safePage - 1) * PAGE_SIZE + idx + 1;
                const seoPct = computeSeoPercent(dest);
                const isPub = dest.status === "Active" || !dest.status;
                return (
                  <tr key={dest._id}>
                    <td style={{ fontWeight: 700, color: "#475569" }}>{rowNum}</td>
                    <td>
                      <div className="adm-title-cell">
                        <img
                          src={dest.image || "/images/populardestination/1img.jpg"}
                          alt={dest.title}
                          className="adm-row-thumb"
                        />
                        <div>
                          <div className="adm-title-main">{dest.title}</div>
                          <div className="adm-title-sub">
                            {dest.shotDescription || dest.destinationType || "Kashmir"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <span className="adm-badge adm-badge-cat">
                        {dest.region || "Jammu & Kashmir"}
                      </span>
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <span className="adm-seo-score">
                        <CheckCircle2 size={14} color="#16A34A" />
                        <span>{seoPct}%</span>
                      </span>
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <span className={`adm-badge ${isPub ? "adm-badge-published" : "adm-badge-draft"}`}>
                        {isPub ? "Published" : dest.status}
                      </span>
                    </td>
                    <td>
                      <div className="adm-action-icons">
                        <Link
                          href={`/Popular_Destinations/destination?q=${dest.slug}`}
                          target="_blank"
                          className="adm-icon-btn"
                          title="Preview Destination"
                        >
                          <Eye size={14} />
                        </Link>
                        <Link
                          href={`/admin/destinations/${dest._id}`}
                          className="adm-icon-btn"
                          title="Edit Destination"
                        >
                          <Pencil size={14} />
                        </Link>
                        <button
                          type="button"
                          className="adm-icon-btn"
                          title="Duplicate Destination"
                          onClick={() => handleDuplicate(dest)}
                        >
                          <Copy size={14} />
                        </button>
                        <button
                          type="button"
                          className="adm-icon-btn danger"
                          title="Delete Destination"
                          onClick={() => handleDelete(dest)}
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
        <span>
          Showing {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1} –{" "}
          {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} destinations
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
