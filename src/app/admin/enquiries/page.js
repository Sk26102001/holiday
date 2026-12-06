"use client";

import { useState, useEffect, useMemo } from "react";
import { api } from "@/lib/api";
import { openDatePicker } from "@/lib/openDatePicker";
import {
  Search,
  Mail,
  Phone,
  Calendar,
  FileText,
  Users,
  PhoneCall,
  CheckCircle2,
  XCircle,
  Clock,
  Hourglass,
  Briefcase,
  Eye,
  SquarePen,
  MessageCircle,
  Trash2,
  Download,
  ChevronLeft,
  ChevronRight,
  X,
  Save,
} from "lucide-react";

const PAGE_SIZE = 8;

const STATUS_OPTIONS = ["New", "In Progress", "Follow Up", "Converted", "Closed"];

function normalizeStatus(status) {
  const s = (status || "New").trim();
  if (s === "Contacted") return "In Progress";
  if (s === "Qualified") return "Converted";
  if (STATUS_OPTIONS.includes(s)) return s;
  return "New";
}

function getStatusBadgeMeta(status) {
  const norm = normalizeStatus(status);
  switch (norm) {
    case "New":
      return { cls: "adm-badge-new", Icon: CheckCircle2, label: "New" };
    case "In Progress":
      return { cls: "adm-badge-progress", Icon: Hourglass, label: "In Progress" };
    case "Follow Up":
      return { cls: "adm-badge-followup", Icon: Hourglass, label: "Follow Up" };
    case "Converted":
      return { cls: "adm-badge-converted", Icon: CheckCircle2, label: "Converted" };
    case "Closed":
    default:
      return { cls: "adm-badge-closed", Icon: Hourglass, label: "Closed" };
  }
}

function formatEnquiryDateParts(item) {
  const raw = item.createdAt || item.date;
  if (!raw) return { dateStr: "Recent", timeStr: "" };
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) {
    return { dateStr: String(raw), timeStr: "" };
  }
  const dateStr = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timeStr = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return { dateStr, timeStr };
}

function formatTravelDate(dateStr) {
  if (!dateStr) return "Flexible Dates";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatPersonLines(item) {
  if (item.adults || item.children) {
    const aNum = Number(item.adults) || 0;
    const cNum = Number(item.children) || 0;
    const lines = [];
    if (aNum > 0) lines.push(`${aNum} ${aNum === 1 ? "Adult" : "Adults"}`);
    if (cNum > 0) lines.push(`${cNum} ${cNum === 1 ? "Child" : "Children"}`);
    if (lines.length > 0) return lines;
  }
  const raw = (item.members || "2 Adults").trim();
  if (raw.includes(",")) {
    return raw.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return [raw];
}

function formatWhatsAppHref(item) {
  const digits = String(item.mobile || "").replace(/\D/g, "");
  const clean = digits.length === 10 ? `91${digits}` : digits;
  const text = encodeURIComponent(
    `Hello ${item.fullName || "Traveler"}, thank you for your Maximtrip enquiry regarding ${
      item.packageName || item.distination || "Kashmir Holiday Package"
    }. How can we help you plan your trip?`
  );
  return `https://wa.me/${clean}?text=${text}`;
}

function formatSourceLabel(source) {
  const s = String(source || "Holiday Package").trim();
  if (!s || s === "website" || s === "quick-enquiry" || s === "package-detail") {
    return "Holiday Package";
  }
  if (s === "custom-quote") return "Custom Quote";
  if (s === "callback") return "Callback Request";
  return s.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Filters matching Image 4
  const [searchTerm, setSearchTerm] = useState("");
  const [destFilter, setDestFilter] = useState("All");
  const [pkgFilter, setPkgFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  // Modals
  const [viewingItem, setViewingItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({
    status: "New",
    packageName: "",
    distination: "",
    date: "",
    members: "",
    message: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.getEnquiries();
      if (res.success && Array.isArray(res.data)) {
        setEnquiries(res.data);
      }
    } catch (err) {
      console.error("Failed to load enquiries", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // KPI Counters
  const kpis = useMemo(() => {
    let newCount = 0;
    let progressCount = 0;
    let convertedCount = 0;
    let closedCount = 0;

    enquiries.forEach((e) => {
      const st = normalizeStatus(e.status);
      if (st === "New") newCount += 1;
      else if (st === "In Progress" || st === "Follow Up") progressCount += 1;
      else if (st === "Converted") convertedCount += 1;
      else if (st === "Closed") closedCount += 1;
    });

    return {
      total: enquiries.length,
      newCount,
      progressCount,
      convertedCount,
      closedCount,
    };
  }, [enquiries]);

  // Dynamic Filter Dropdowns
  const destinationOptions = useMemo(() => {
    const set = new Set();
    enquiries.forEach((e) => {
      if (e.distination) set.add(e.distination.trim());
    });
    return Array.from(set).sort();
  }, [enquiries]);

  const packageOptions = useMemo(() => {
    const set = new Set();
    enquiries.forEach((e) => {
      if (e.packageName) set.add(e.packageName.trim());
    });
    return Array.from(set).sort();
  }, [enquiries]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return enquiries.filter((e) => {
      const hay = `${e.fullName || ""} ${e.email || ""} ${e.mobile || ""} ${e.distination || ""} ${
        e.packageName || ""
      }`.toLowerCase();
      if (q && !hay.includes(q)) return false;

      if (destFilter !== "All" && (e.distination || "").trim() !== destFilter) return false;
      if (pkgFilter !== "All" && (e.packageName || "").trim() !== pkgFilter) return false;

      const norm = normalizeStatus(e.status);
      if (statusFilter !== "All" && norm !== statusFilter) return false;

      if (fromDate || toDate) {
        const raw = e.createdAt || e.date;
        const d = raw ? new Date(raw) : null;
        if (d && !Number.isNaN(d.getTime())) {
          const dayIso = d.toISOString().slice(0, 10);
          if (fromDate && dayIso < fromDate) return false;
          if (toDate && dayIso > toDate) return false;
        }
      }

      return true;
    });
  }, [enquiries, searchTerm, destFilter, pkgFilter, statusFilter, fromDate, toDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleStatusChange = async (id, nextStatus) => {
    try {
      const res = await api.updateEnquiry(id, { status: nextStatus });
      if (res.success) {
        setEnquiries((prev) =>
          prev.map((item) => (item._id === id ? { ...item, status: nextStatus } : item))
        );
        if (viewingItem?._id === id) {
          setViewingItem((v) => ({ ...v, status: nextStatus }));
        }
        showToast(`Status updated to ${nextStatus}.`);
      } else {
        showToast(res.message || "Failed to update status", "error");
      }
    } catch {
      showToast("Error updating enquiry status", "error");
    }
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setEditForm({
      status: normalizeStatus(item.status),
      packageName: item.packageName || "",
      distination: item.distination || "",
      date: item.date || "",
      members: item.members || "",
      message: item.message || "",
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingItem) return;
    setSavingEdit(true);
    try {
      const res = await api.updateEnquiry(editingItem._id, editForm);
      if (res.success) {
        setEnquiries((prev) =>
          prev.map((item) => (item._id === editingItem._id ? { ...item, ...editForm } : item))
        );
        setEditingItem(null);
        showToast("Enquiry details updated.");
      } else {
        showToast(res.message || "Failed to update enquiry", "error");
      }
    } catch {
      showToast("Network error while saving enquiry", "error");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (item) => {
    if (!confirm(`Delete enquiry from "${item.fullName || "Customer"}"?`)) return;
    try {
      const res = await api.deleteEnquiry(item._id);
      if (res.success) {
        setEnquiries((prev) => prev.filter((x) => x._id !== item._id));
        if (viewingItem?._id === item._id) setViewingItem(null);
        if (editingItem?._id === item._id) setEditingItem(null);
        showToast("Enquiry deleted.");
      } else {
        showToast(res.message || "Failed to delete enquiry", "error");
      }
    } catch {
      showToast("Error deleting enquiry", "error");
    }
  };

  const handleExportExcel = () => {
    if (filtered.length === 0) {
      showToast("No enquiries match your current filter to export.", "error");
      return;
    }
    const headers = [
      "S.No",
      "Enquiry Date",
      "Full Name",
      "Mobile",
      "Email",
      "Source",
      "Destination",
      "Package",
      "Travel Date",
      "Members",
      "Status",
      "Message",
    ];
    const rows = filtered.map((item, idx) => {
      const { dateStr, timeStr } = formatEnquiryDateParts(item);
      return [
        idx + 1,
        `"${dateStr} ${timeStr}"`,
        `"${(item.fullName || "").replace(/"/g, '""')}"`,
        `"${(item.mobile || "").replace(/"/g, '""')}"`,
        `"${(item.email || "").replace(/"/g, '""')}"`,
        `"${formatSourceLabel(item.source)}"`,
        `"${(item.distination || "").replace(/"/g, '""')}"`,
        `"${(item.packageName || "").replace(/"/g, '""')}"`,
        `"${(item.date || "Flexible").replace(/"/g, '""')}"`,
        `"${formatPersonLines(item).join(", ").replace(/"/g, '""')}"`,
        `"${normalizeStatus(item.status)}"`,
        `"${(item.message || "").replace(/"/g, '""')}"`,
      ].join(",");
    });

    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `maximtrip_enquiries_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filtered.length} enquiries to Excel CSV.`);
  };

  const resetAllFilters = () => {
    setSearchTerm("");
    setDestFilter("All");
    setPkgFilter("All");
    setStatusFilter("All");
    setFromDate("");
    setToDate("");
    setPage(1);
  };

  const startIdx = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(filtered.length, safePage * PAGE_SIZE);

  return (
    <div>
      {/* Top Header matching Image 4 */}
      <div className="adm-panel-head" style={{ marginBottom: 18 }}>
        <div className="adm-panel-title-group">
          <div className="adm-panel-icon" style={{ width: 44, height: 44 }}>
            <Mail size={22} />
          </div>
          <div>
            <h1 className="adm-panel-title" style={{ fontSize: 24 }}>
              Enquiry List
            </h1>
            <p className="adm-panel-sub">Manage and track all holiday package enquiries.</p>
          </div>
        </div>

        {(searchTerm || destFilter !== "All" || pkgFilter !== "All" || statusFilter !== "All" || fromDate || toDate) && (
          <button type="button" className="adm-btn-outline" onClick={resetAllFilters}>
            <X size={14} /> Clear Filters
          </button>
        )}
      </div>

      {/* 5 Pastel KPI Cards (Image 4) */}
      <div className="adm-stat-row">
        <button
          type="button"
          className="adm-stat-card tone-blue"
          style={{ textAlign: "left", cursor: "pointer" }}
          onClick={() => {
            setStatusFilter("All");
            setPage(1);
          }}
        >
          <span className="adm-stat-icon">
            <FileText size={22} />
          </span>
          <div className="adm-stat-body">
            <div className="adm-stat-label">Total Enquiries</div>
            <div className="adm-stat-num">{kpis.total.toLocaleString("en-IN")}</div>
          </div>
        </button>

        <button
          type="button"
          className="adm-stat-card tone-green"
          style={{ textAlign: "left", cursor: "pointer" }}
          onClick={() => {
            setStatusFilter(statusFilter === "New" ? "All" : "New");
            setPage(1);
          }}
        >
          <span className="adm-stat-icon">
            <Users size={22} />
          </span>
          <div className="adm-stat-body">
            <div className="adm-stat-label">New Enquiries</div>
            <div className="adm-stat-num">{kpis.newCount.toLocaleString("en-IN")}</div>
          </div>
        </button>

        <button
          type="button"
          className="adm-stat-card tone-sky"
          style={{ textAlign: "left", cursor: "pointer" }}
          onClick={() => {
            setStatusFilter(statusFilter === "In Progress" ? "All" : "In Progress");
            setPage(1);
          }}
        >
          <span className="adm-stat-icon">
            <PhoneCall size={22} />
          </span>
          <div className="adm-stat-body">
            <div className="adm-stat-label">In Progress</div>
            <div className="adm-stat-num">{kpis.progressCount.toLocaleString("en-IN")}</div>
          </div>
        </button>

        <button
          type="button"
          className="adm-stat-card tone-orange"
          style={{ textAlign: "left", cursor: "pointer" }}
          onClick={() => {
            setStatusFilter(statusFilter === "Converted" ? "All" : "Converted");
            setPage(1);
          }}
        >
          <span className="adm-stat-icon">
            <CheckCircle2 size={22} />
          </span>
          <div className="adm-stat-body">
            <div className="adm-stat-label">Converted</div>
            <div className="adm-stat-num">{kpis.convertedCount.toLocaleString("en-IN")}</div>
          </div>
        </button>

        <button
          type="button"
          className="adm-stat-card tone-rose"
          style={{ textAlign: "left", cursor: "pointer" }}
          onClick={() => {
            setStatusFilter(statusFilter === "Closed" ? "All" : "Closed");
            setPage(1);
          }}
        >
          <span className="adm-stat-icon">
            <XCircle size={22} />
          </span>
          <div className="adm-stat-body">
            <div className="adm-stat-label">Closed</div>
            <div className="adm-stat-num">{kpis.closedCount.toLocaleString("en-IN")}</div>
          </div>
        </button>
      </div>

      {/* Main White Panel */}
      <div className="adm-panel">
        {toast && <div className={`adm-toast ${toast.type}`}>{toast.msg}</div>}

        {/* Multi-Filter Search Bar matching Image 4 */}
        <form
          className="adm-filter-row"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
          }}
        >
          <div className="adm-search-box" style={{ minWidth: 230 }}>
            <Search size={15} />
            <input
              type="text"
              placeholder="Search by Name, Mobile, Email or Destination..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            className="adm-select"
            value={destFilter}
            onChange={(e) => {
              setDestFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All Destinations</option>
            {destinationOptions.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            className="adm-select"
            value={pkgFilter}
            onChange={(e) => {
              setPkgFilter(e.target.value);
              setPage(1);
            }}
            style={{ maxWidth: 190 }}
          >
            <option value="All">All Packages</option>
            {packageOptions.map((p) => (
              <option key={p} value={p}>
                {p}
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
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <div className="adm-date-range-box" title="Filter by Enquiry Date Range">
            <Calendar
              size={14}
              style={{ color: "#475569", flexShrink: 0, cursor: "pointer" }}
              onClick={(e) => {
                const firstInput = e.currentTarget.parentElement?.querySelector("input");
                if (firstInput) {
                  firstInput.focus();
                  openDatePicker(firstInput);
                }
              }}
            />
            <input
              type="date"
              aria-label="From Date"
              value={fromDate}
              onClick={(e) => openDatePicker(e.currentTarget)}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
            />
            <span style={{ color: "#94A3B8" }}>–</span>
            <input
              type="date"
              aria-label="To Date"
              value={toDate}
              onClick={(e) => openDatePicker(e.currentTarget)}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <button type="submit" className="adm-btn-blue">
            <Search size={14} /> Search
          </button>
        </form>

        {/* 10-Column Blue Header Table */}
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Enquiry Date</th>
                <th>Name</th>
                <th>Contact Details</th>
                <th>Travel Details</th>
                <th style={{ width: "20%" }}>Destination / Package</th>
                <th style={{ textAlign: "center" }}>Travel Date</th>
                <th style={{ textAlign: "center" }}>Persons</th>
                <th style={{ textAlign: "center" }}>Status</th>
                <th style={{ width: 174 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: "center", padding: 36, color: "#64748B" }}>
                    Loading enquiries...
                  </td>
                </tr>
              ) : pageItems.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: "center", padding: 36, color: "#64748B" }}>
                    No enquiries match the selected criteria.
                  </td>
                </tr>
              ) : (
                pageItems.map((item, idx) => {
                  const rowNum = (safePage - 1) * PAGE_SIZE + idx + 1;
                  const { dateStr, timeStr } = formatEnquiryDateParts(item);
                  const personLines = formatPersonLines(item);
                  const badge = getStatusBadgeMeta(item.status);
                  const BadgeIcon = badge.Icon;

                  return (
                    <tr key={item._id}>
                      <td style={{ fontWeight: 700, color: "#475569" }}>{rowNum}</td>

                      <td style={{ whiteSpace: "nowrap" }}>
                        <div style={{ fontWeight: 700, color: "#0F172A" }}>{dateStr}</div>
                        {timeStr && <div className="adm-title-sub">{timeStr}</div>}
                      </td>

                      <td style={{ fontWeight: 700, color: "#0F172A", whiteSpace: "nowrap" }}>
                        {item.fullName || "Guest"}
                      </td>

                      <td>
                        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                          <a
                            href={`tel:${item.mobile}`}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 5,
                              color: "#0F172A",
                              fontWeight: 600,
                              textDecoration: "none",
                              whiteSpace: "nowrap",
                            }}
                          >
                            <Phone size={12} style={{ color: "#0A66E6", flexShrink: 0 }} />
                            <span>{item.mobile}</span>
                          </a>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 5,
                              color: "#475569",
                              fontSize: 11.5,
                            }}
                          >
                            <Mail size={12} style={{ color: "#0A66E6", flexShrink: 0 }} />
                            <span>{item.email || "—"}</span>
                          </span>
                        </div>
                      </td>

                      <td style={{ whiteSpace: "nowrap" }}>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            fontWeight: 600,
                            color: "#1E293B",
                          }}
                        >
                          <Briefcase size={13} style={{ color: "#0A66E6", flexShrink: 0 }} />
                          <span>{formatSourceLabel(item.source)}</span>
                        </span>
                      </td>

                      <td>
                        <div className="adm-title-main">
                          {item.packageName || `${item.distination || "Kashmir"} Holiday Package`}
                        </div>
                        <div className="adm-title-sub">
                          {item.distination ? `Destination: ${item.distination}` : "Kashmir Valley"}
                        </div>
                      </td>

                      <td style={{ whiteSpace: "nowrap", textAlign: "center" }}>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            fontWeight: 600,
                            color: "#1E293B",
                          }}
                        >
                          <Calendar size={13} style={{ color: "#0A66E6", flexShrink: 0 }} />
                          <span>{formatTravelDate(item.date)}</span>
                        </span>
                      </td>

                      <td style={{ whiteSpace: "nowrap", fontWeight: 600, color: "#1E293B", textAlign: "center" }}>
                        {personLines.map((line, i) => (
                          <div key={i}>{line}</div>
                        ))}
                      </td>

                      <td style={{ textAlign: "center" }}>
                        <div style={{ position: "relative", display: "inline-block" }}>
                          <span className={`adm-badge ${badge.cls}`} title="Click to change status">
                            <BadgeIcon size={12} />
                            <span>{badge.label}</span>
                          </span>
                          <select
                            aria-label={`Change status for ${item.fullName}`}
                            value={normalizeStatus(item.status)}
                            onChange={(e) => handleStatusChange(item._id, e.target.value)}
                            style={{
                              position: "absolute",
                              inset: 0,
                              opacity: 0,
                              width: "100%",
                              height: "100%",
                              cursor: "pointer",
                            }}
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      <td>
                        <div className="adm-action-icons">
                          <button
                            type="button"
                            className="adm-icon-btn"
                            title="View Full Enquiry Details"
                            onClick={() => setViewingItem(item)}
                          >
                            <Eye size={14} />
                          </button>

                          <button
                            type="button"
                            className="adm-icon-btn"
                            title="Edit Status & Notes"
                            onClick={() => openEditModal(item)}
                          >
                            <SquarePen size={14} />
                          </button>

                          <a
                            href={formatWhatsAppHref(item)}
                            target="_blank"
                            rel="noreferrer"
                            className="adm-icon-btn whatsapp"
                            title="Message on WhatsApp"
                          >
                            <MessageCircle size={14} />
                          </a>

                          <button
                            type="button"
                            className="adm-icon-btn danger"
                            title="Delete Enquiry"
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

        {/* Bottom Pagination + Export to Excel Button (Image 4) */}
        <div className="adm-table-footer">
          <div>
            Showing {startIdx} – {endIdx} of {filtered.length.toLocaleString("en-IN")} enquiries
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <div className="adm-pagination">
              <button
                type="button"
                className="adm-page-btn"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .slice(Math.max(0, safePage - 3), Math.max(5, safePage + 2))
                .map((num) => (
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

            <button type="button" className="adm-btn-outline" onClick={handleExportExcel}>
              <Download size={14} /> Export to Excel
            </button>
          </div>
        </div>
      </div>

      {/* View Full Enquiry Details Modal */}
      {viewingItem && (
        <div className="adm-modal-backdrop" onClick={() => setViewingItem(null)}>
          <div className="adm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="adm-panel-head" style={{ marginBottom: 14 }}>
              <div>
                <h2 className="adm-panel-title" style={{ fontSize: 18 }}>
                  Enquiry from {viewingItem.fullName}
                </h2>
                <p className="adm-panel-sub">
                  Submitted {formatEnquiryDateParts(viewingItem).dateStr}{" "}
                  {formatEnquiryDateParts(viewingItem).timeStr}
                </p>
              </div>
              <button type="button" className="adm-icon-btn" onClick={() => setViewingItem(null)}>
                <X size={16} />
              </button>
            </div>

            <div className="adm-form-card-box" style={{ display: "grid", gap: 10 }}>
              <div className="adm-grid-2">
                <div>
                  <div className="adm-title-sub">Mobile Number</div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{viewingItem.mobile}</div>
                </div>
                <div>
                  <div className="adm-title-sub">Email Address</div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{viewingItem.email || "—"}</div>
                </div>
              </div>

              <div className="adm-grid-2">
                <div>
                  <div className="adm-title-sub">Destination</div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{viewingItem.distination || "Kashmir"}</div>
                </div>
                <div>
                  <div className="adm-title-sub">Package Interested</div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>
                    {viewingItem.packageName || "Customized Package"}
                  </div>
                </div>
              </div>

              <div className="adm-grid-3">
                <div>
                  <div className="adm-title-sub">Travel Date</div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{formatTravelDate(viewingItem.date)}</div>
                </div>
                <div>
                  <div className="adm-title-sub">Travellers</div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>
                    {formatPersonLines(viewingItem).join(", ")}
                  </div>
                </div>
                <div>
                  <div className="adm-title-sub">Lead Status</div>
                  <div style={{ marginTop: 2 }}>
                    <span className={`adm-badge ${getStatusBadgeMeta(viewingItem.status).cls}`}>
                      {normalizeStatus(viewingItem.status)}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <div className="adm-title-sub">Customer Message / Notes</div>
                <div
                  style={{
                    marginTop: 4,
                    padding: 10,
                    background: "#FFFFFF",
                    border: "1px solid #DCE7F7",
                    borderRadius: 8,
                    fontSize: 12.5,
                    color: "#334155",
                    lineHeight: 1.5,
                  }}
                >
                  {viewingItem.message || "No additional notes provided by customer."}
                </div>
              </div>
            </div>

            <div className="adm-editor-footer">
              <button
                type="button"
                className="adm-btn-outline"
                onClick={() => handleDelete(viewingItem)}
              >
                <Trash2 size={14} /> Delete
              </button>

              <div className="adm-footer-btns">
                <a
                  href={formatWhatsAppHref(viewingItem)}
                  target="_blank"
                  rel="noreferrer"
                  className="adm-btn-outline"
                >
                  <MessageCircle size={14} className="adm-wa-svg" /> WhatsApp
                </a>
                <button
                  type="button"
                  className="adm-btn-orange"
                  onClick={() => {
                    const item = viewingItem;
                    setViewingItem(null);
                    openEditModal(item);
                  }}
                >
                  <SquarePen size={14} /> Edit Enquiry
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Enquiry Status & Details Modal */}
      {editingItem && (
        <div className="adm-modal-backdrop" onClick={() => setEditingItem(null)}>
          <div className="adm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="adm-panel-head" style={{ marginBottom: 14 }}>
              <div>
                <h2 className="adm-panel-title" style={{ fontSize: 18 }}>
                  Update Enquiry — {editingItem.fullName}
                </h2>
                <p className="adm-panel-sub">{editingItem.mobile}</p>
              </div>
              <button type="button" className="adm-icon-btn" onClick={() => setEditingItem(null)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} style={{ display: "grid", gap: 12 }}>
              <div className="adm-grid-2">
                <div>
                  <label className="adm-field-label">Enquiry Status</label>
                  <select
                    className="adm-input"
                    value={editForm.status}
                    onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value }))}
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="adm-field-label">Destination</label>
                  <input
                    className="adm-input"
                    value={editForm.distination}
                    onChange={(e) => setEditForm((f) => ({ ...f, distination: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <label className="adm-field-label">Package Name</label>
                <input
                  className="adm-input"
                  value={editForm.packageName}
                  onChange={(e) => setEditForm((f) => ({ ...f, packageName: e.target.value }))}
                />
              </div>

              <div className="adm-grid-2">
                <div>
                  <label className="adm-field-label">Preferred Travel Date</label>
                  <input
                    type={
                      !editForm.date || /^\d{4}-\d{2}-\d{2}$/.test(editForm.date)
                        ? "date"
                        : "text"
                    }
                    className="adm-input"
                    style={{ cursor: "pointer" }}
                    value={editForm.date}
                    onClick={(e) => openDatePicker(e.currentTarget)}
                    onBlur={(e) => {
                      if (editForm.date && !/^\d{4}-\d{2}-\d{2}$/.test(editForm.date)) {
                        e.currentTarget.type = "text";
                        e.currentTarget.value = editForm.date;
                      }
                    }}
                    onChange={(e) => setEditForm((f) => ({ ...f, date: e.target.value }))}
                    placeholder="e.g. 2026-12-15"
                  />
                </div>
                <div>
                  <label className="adm-field-label">Persons / Members</label>
                  <input
                    className="adm-input"
                    value={editForm.members}
                    onChange={(e) => setEditForm((f) => ({ ...f, members: e.target.value }))}
                    placeholder="e.g. 2 Adults, 1 Child"
                  />
                </div>
              </div>

              <div>
                <label className="adm-field-label">Customer Message / Follow-Up Notes</label>
                <textarea
                  rows={3}
                  className="adm-textarea"
                  value={editForm.message}
                  onChange={(e) => setEditForm((f) => ({ ...f, message: e.target.value }))}
                />
              </div>

              <div className="adm-editor-footer">
                <div className="adm-footer-btns">
                  <button
                    type="button"
                    className="adm-btn-outline"
                    onClick={() => setEditingItem(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={savingEdit} className="adm-btn-orange">
                    <Save size={14} /> {savingEdit ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
