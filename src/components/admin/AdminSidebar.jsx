"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  BookOpen,
  MapPin,
  HelpCircle,
  LayoutGrid,
  Mail,
  Layers,
  FileText,
  Search,
  Globe,
  LogOut,
  X,
} from "lucide-react";
import { auth } from "@/lib/auth";

export default function AdminSidebar({ isOpen = false, onClose }) {
  const pathname = usePathname() || "/admin";

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Holiday Packages", href: "/admin/packages", icon: Briefcase },
    { label: "Travel Blogs", href: "/admin/blogs", icon: BookOpen },
    { label: "Top Destinations", href: "/admin/destinations", icon: MapPin },
    { label: "FAQs", href: "/admin/faqs", icon: HelpCircle },
    { label: "Footer Contents", href: "/admin/footer", icon: LayoutGrid },
    { label: "Enquiry List", href: "/admin/enquiries", icon: Mail },
    { label: "Categories", href: "/admin/categories", icon: Layers },
    { label: "Custom Pages", href: "/admin/pages", icon: FileText },
    { label: "SEO Settings", href: "/admin/seo", icon: Search },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="adm-sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`adm-sidebar ${isOpen ? "open" : ""}`} aria-label="Admin sidebar navigation">
        <div className="adm-sidebar-top">
          {/* Brand Header */}
          <div className="adm-sidebar-brand">
            <Link href="/admin" className="adm-brand-group" onClick={onClose}>
              <img src="/images/maximtrip-logo.jpg" alt="Maximtrip Admin" />
            </Link>
            <button
              type="button"
              className="adm-icon-btn adm-sidebar-close"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X size={16} />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="adm-side-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`adm-side-link ${isActive ? "active" : ""}`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Controls */}
        <div className="adm-sidebar-footer">
          <Link
            href="/"
            target="_blank"
            className="adm-btn-outline"
            style={{ width: "100%", justifyContent: "flex-start" }}
          >
            <Globe size={15} />
            <span>View Live Website</span>
          </Link>

          <button
            type="button"
            onClick={() => auth.logout()}
            className="adm-btn-outline"
            style={{ width: "100%", justifyContent: "flex-start" }}
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
