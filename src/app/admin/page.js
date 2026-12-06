"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import {
  Briefcase,
  FileText,
  MapPin,
  HelpCircle,
  Mail,
  Calendar,
  LayoutGrid,
  ArrowRight,
  Layers,
  Search,
} from "lucide-react";

function MountainArt({ color = "#9EC5F8" }) {
  return (
    <svg className="adm-module-art" viewBox="0 0 360 90" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.12" />
          <stop offset="100%" stopColor={color} stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <path
        d="M0 90 L0 68 C50 66 95 72 150 56 L220 62 L270 16 L310 48 L335 32 L360 58 L360 90 Z"
        fill={`url(#grad-${color})`}
      />
      <path
        d="M270 16 L252 44 L268 38 L279 47 L286 35 L310 48 L270 16 Z"
        fill="#FFFFFF"
        fillOpacity="0.65"
      />
    </svg>
  );
}

function PineArt({ tint = "#FBBF77" }) {
  return (
    <svg className="adm-module-art" viewBox="0 0 360 90" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 90 L0 72 Q90 60 180 74 T360 54 L360 90 Z"
        fill={tint}
        fillOpacity="0.28"
      />
      <g fill={tint} fillOpacity="0.55">
        <polygon points="275,20 262,56 288,56" />
        <polygon points="275,35 258,72 292,72" />
        <polygon points="308,28 296,60 320,60" />
        <polygon points="308,42 292,76 324,76" />
        <polygon points="336,36 326,64 346,64" />
      </g>
    </svg>
  );
}

function HeritageArt() {
  return (
    <svg className="adm-module-art" viewBox="0 0 360 90" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 90 L0 70 Q120 60 240 72 L360 64 L360 90 Z"
        fill="#A9D2FA"
        fillOpacity="0.34"
      />
      <g fill="#A9D2FA" fillOpacity="0.58">
        <rect x="266" y="42" width="38" height="44" rx="2" />
        <path d="M266 42 Q285 16 304 42 Z" />
        <rect x="252" y="34" width="7" height="52" />
        <polygon points="255.5,24 251,34 260,34" />
        <rect x="311" y="34" width="7" height="52" />
        <polygon points="314.5,24 310,34 319,34" />
        <rect x="328" y="46" width="20" height="40" />
        <path d="M328 46 Q338 30 348 46 Z" />
      </g>
    </svg>
  );
}

function ChecklistArt() {
  return (
    <svg className="adm-module-art" viewBox="0 0 360 90" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 90 L0 74 Q140 62 280 74 L360 66 L360 90 Z"
        fill="#BFDBFE"
        fillOpacity="0.34"
      />
      <g transform="translate(274, 14)" opacity="0.55">
        <rect x="0" y="6" width="52" height="64" rx="8" fill="#EFF6FF" stroke="#7CB2F5" strokeWidth="3" />
        <rect x="14" y="0" width="24" height="12" rx="4" fill="#93C5FD" />
        <path d="M11 26 L16 31 L24 22" fill="none" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" />
        <line x1="28" y1="27" x2="43" y2="27" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
        <path d="M11 41 L16 46 L24 37" fill="none" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" />
        <line x1="28" y1="42" x2="43" y2="42" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
        <path d="M11 56 L16 61 L24 52" fill="none" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" />
        <line x1="28" y1="57" x2="43" y2="57" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default function AdminDashboard() {
  const [counts, setCounts] = useState({
    packages: 0,
    blogs: 0,
    destinations: 0,
    faqs: 0,
    newEnquiries: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const [pkgs, blogs, dests, faqs, enquiries] = await Promise.all([
          api.getPackages({ all: true, limit: 100 }),
          api.getBlogs(),
          api.getDestinations(),
          api.getFaqs(),
          api.getEnquiries(),
        ]);

        const enqList = enquiries.success && Array.isArray(enquiries.data) ? enquiries.data : [];
        const newEnq = enqList.filter((e) => !e.status || e.status === "New").length;

        setCounts({
          packages: pkgs.success && Array.isArray(pkgs.data) ? pkgs.data.length : 0,
          blogs: blogs.success && Array.isArray(blogs.data) ? blogs.data.length : 0,
          destinations: dests.success && Array.isArray(dests.data) ? dests.data.length : 0,
          faqs: faqs.success && Array.isArray(faqs.data) ? faqs.data.length : 0,
          newEnquiries: newEnq,
        });
      } catch (err) {
        console.error("Failed to load dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const todayFormatted = new Date().toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const stats = [
    {
      label: "Total Packages",
      value: counts.packages,
      delta: "+12%",
      tone: "tone-blue",
      icon: Briefcase,
      href: "/admin/packages",
    },
    {
      label: "Total Blogs",
      value: counts.blogs,
      delta: "+18%",
      tone: "tone-orange",
      icon: FileText,
      href: "/admin/blogs",
    },
    {
      label: "Total Destinations",
      value: counts.destinations,
      delta: "+7%",
      tone: "tone-sky",
      icon: MapPin,
      href: "/admin/destinations",
    },
    {
      label: "Total FAQs",
      value: counts.faqs,
      tone: "tone-purple",
      icon: HelpCircle,
      href: "/admin/faqs",
    },
    {
      label: "New Enquiries",
      value: counts.newEnquiries,
      viewAll: true,
      tone: "tone-green",
      icon: Mail,
      href: "/admin/enquiries",
    },
  ];

  const modules = [
    {
      title: "Holiday Packages",
      desc: "Create, edit, delete holiday packages with SEO setup.",
      cta: "Manage Packages",
      href: "/admin/packages",
      icon: Briefcase,
      iconColor: "#0A66E6",
      art: <MountainArt color="#8BB8F8" />,
    },
    {
      title: "Blogs",
      desc: "Add and manage travel blogs with SEO setup.",
      cta: "Manage Blogs",
      href: "/admin/blogs",
      icon: FileText,
      iconColor: "#F97316",
      art: <PineArt tint="#F9A86A" />,
    },
    {
      title: "Top Destinations",
      desc: "Manage destination pages with SEO setup.",
      cta: "Manage Destinations",
      href: "/admin/destinations",
      icon: MapPin,
      iconColor: "#0A66E6",
      art: <MountainArt color="#92C5FA" />,
    },
    {
      title: "FAQs",
      desc: "Create and manage frequently asked questions.",
      cta: "Manage FAQs",
      href: "/admin/faqs",
      icon: HelpCircle,
      iconColor: "#7C3AED",
      art: <HeritageArt />,
    },
    {
      title: "Footer Contents",
      desc: "Update footer text, links, contact and other contents.",
      cta: "Manage Footer",
      href: "/admin/footer",
      icon: LayoutGrid,
      iconColor: "#0A66E6",
      art: <PineArt tint="#65C98E" />,
    },
    {
      title: "Enquiry List",
      desc: "View, filter and manage package enquiries.",
      cta: "View Enquiries",
      href: "/admin/enquiries",
      icon: Mail,
      iconColor: "#0A66E6",
      art: <ChecklistArt />,
    },
    {
      title: "Categories",
      desc: "Organize tour categories, filters & category SEO.",
      cta: "Manage Categories",
      href: "/admin/categories",
      icon: Layers,
      iconColor: "#0A66E6",
      art: <MountainArt color="#92C5FA" />,
    },
    {
      title: "Custom Pages",
      desc: "Create About Us, Policies and custom info pages.",
      cta: "Manage Pages",
      href: "/admin/pages",
      icon: FileText,
      iconColor: "#F97316",
      art: <HeritageArt />,
    },
    {
      title: "SEO Settings",
      desc: "Configure Meta Tags, Canonical URLs & Schema Markup.",
      cta: "Manage SEO",
      href: "/admin/seo",
      icon: Search,
      iconColor: "#7C3AED",
      art: <ChecklistArt />,
    },
  ];

  return (
    <div>
      {/* Header Banner */}
      <div className="adm-dash-header">
        <div>
          <h1 className="adm-dash-title">Holiday Website Admin Panel</h1>
          <p className="adm-dash-sub">
            Manage your holiday packages, blogs, destinations, FAQs, enquiries and website content from here.
          </p>
        </div>

        <div className="adm-date-pill border border-gray-200 shadow-md">
          <Calendar size={17} color="#1E293B" />
          <span>{todayFormatted}</span>
        </div>
      </div>

      {/* 5 Stat KPI Cards */}
      <div className="adm-stat-row">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.label} href={s.href} className={`adm-stat-card ${s.tone}`}>
              <div className="adm-stat-icon">
                <Icon size={24} strokeWidth={2.1} />
              </div>
              <div className="adm-stat-body">
                <div className="adm-stat-label">{s.label}</div>
                <div className="adm-stat-num-row">
                  <span className="adm-stat-num">{loading ? "..." : s.value}</span>
                  {s.delta && <span className="adm-stat-delta">↑ {s.delta}</span>}
                  {s.viewAll && (
                    <span className="adm-stat-viewall">View All →</span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* 6 Illustrated Module Cards */}
      <div className="adm-module-grid">
        {modules.map((m) => {
          const Icon = m.icon;
          return (
            <section key={m.title} className="adm-module-card">
              <div className="adm-module-top">
                <div className="adm-module-icon" style={{ color: m.iconColor }}>
                  <Icon size={34} strokeWidth={2} />
                </div>
                <div>
                  <h2 className="adm-module-title">{m.title}</h2>
                  <p className="adm-module-desc">{m.desc}</p>
                </div>
              </div>

              <Link href={m.href} className="adm-module-cta">
                <span>{m.cta}</span>
                <ArrowRight size={15} />
              </Link>

              {m.art}
            </section>
          );
        })}
      </div>
    </div>
  );
}
