"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import {
  HelpCircle,
  Plus,
  Search,
  SquarePen,
  Copy,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const PAGE_SIZE = 10;

const DEFAULT_CATEGORIES = [
  "Kashmir Travel",
  "Booking & Payments",
  "Honeymoon",
  "Hotels & Houseboats",
  "Transport & Sightseeing",
  "General",
];

export default function AdminFaqsListPage() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadFaqs = async () => {
    setLoading(true);
    try {
      const res = await api.getFaqs();
      if (res.success && Array.isArray(res.data)) {
        setFaqs(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch FAQs", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFaqs();
  }, []);

  const categories = useMemo(() => {
    const set = new Set(DEFAULT_CATEGORIES);
    faqs.forEach((f) => {
      if (f.category) set.add(f.category);
    });
    return Array.from(set);
  }, [faqs]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return faqs.filter((item) => {
      if (q) {
        const hay = `${item.question || ""} ${item.answer || ""} ${item.category || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (catFilter !== "All" && (item.category || "Kashmir Travel") !== catFilter) return false;
      if (statusFilter !== "All" && (item.status || "Active") !== statusFilter) return false;
      return true;
    });
  }, [faqs, searchTerm, catFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleDuplicate = async (item) => {
    try {
      const payload = {
        question: `${item.question} (Copy)`,
        answer: item.answer,
        category: item.category || "Kashmir Travel",
        displayOrder: faqs.length + 1,
        status: "Draft",
      };
      const res = await api.createFaq(payload);
      if (res.success && res.data) {
        setFaqs((prev) => [...prev, res.data]);
        showToast("FAQ duplicated as Draft.");
      }
    } catch {
      showToast("Failed to duplicate FAQ", "error");
    }
  };

  const handleDelete = async (item) => {
    if (!confirm(`Delete FAQ "${item.question}"?`)) return;
    try {
      const res = await api.deleteFaq(item._id);
      if (res.success) {
        setFaqs((prev) => prev.filter((f) => f._id !== item._id));
        showToast("FAQ deleted successfully.");
      } else {
        showToast(res.message || "Delete failed", "error");
      }
    } catch {
      showToast("Error deleting FAQ", "error");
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
            <HelpCircle size={20} />
          </div>
          <div>
            <h1 className="adm-panel-title">FAQ Management</h1>
            <p className="adm-panel-sub">Create, edit and reorder homepage & package FAQs.</p>
          </div>
        </div>

        <Link href="/admin/faqs/new" className="adm-btn-orange">
          <Plus size={15} /> Add New FAQ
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
            placeholder="Search FAQ question or keyword..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          className="adm-select"
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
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
              <th style={{ width: "46%" }}>Question</th>
              <th style={{ width: "17%", textAlign: "center" }}>Category</th>
              <th style={{ width: "9%", textAlign: "center" }}>Order</th>
              <th style={{ width: "11%", textAlign: "center" }}>Status</th>
              <th style={{ width: 148 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: 32, color: "#64748B" }}>
                  Loading FAQs...
                </td>
              </tr>
            ) : pageItems.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: 32, color: "#64748B" }}>
                  No FAQs found.
                </td>
              </tr>
            ) : (
              pageItems.map((item, idx) => (
                <tr key={item._id}>
                  <td style={{ fontWeight: 700, color: "#475569" }}>
                    {(safePage - 1) * PAGE_SIZE + idx + 1}
                  </td>
                  <td>
                    <div className="adm-title-main">{item.question}</div>
                    <div className="adm-title-sub">
                      {item.answer}
                    </div>
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <span className="adm-badge adm-badge-cat">
                      {item.category || "Kashmir Travel"}
                    </span>
                  </td>
                  <td style={{ textAlign: "center", fontWeight: 700 }}>
                    {item.displayOrder ?? idx + 1}
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <span className={`adm-badge ${statusBadgeClass(item.status)}`}>
                      {item.status || "Active"}
                    </span>
                  </td>
                  <td>
                    <div className="adm-action-icons">
                      <Link
                        href={`/admin/faqs/${item._id}`}
                        className="adm-icon-btn"
                        title="Edit FAQ"
                      >
                        <SquarePen size={14} />
                      </Link>
                      <button
                        type="button"
                        className="adm-icon-btn"
                        title="Clone FAQ"
                        onClick={() => handleDuplicate(item)}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        className="adm-icon-btn danger"
                        title="Delete FAQ"
                        onClick={() => handleDelete(item)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="adm-table-footer">
        <div>
          Showing {startIdx} – {endIdx} of {filtered.length} FAQs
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
