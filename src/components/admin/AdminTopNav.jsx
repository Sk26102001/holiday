"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  MapPin,
  HelpCircle,
  LayoutGrid,
  Mail,
  Layers,
  BookOpen,
  Search,
  Globe,
  LogOut,
} from "lucide-react";
import { auth } from "@/lib/auth";

export default function AdminTopNav() {
  const pathname = usePathname() || "/admin";

  const links = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Packages", href: "/admin/packages", icon: Briefcase },
    { label: "Blogs", href: "/admin/blogs", icon: BookOpen },
    { label: "Destinations", href: "/admin/destinations", icon: MapPin },
    { label: "FAQs", href: "/admin/faqs", icon: HelpCircle },
    { label: "Footer", href: "/admin/footer", icon: LayoutGrid },
    { label: "Enquiries", href: "/admin/enquiries", icon: Mail },
    { label: "Categories", href: "/admin/categories", icon: Layers },
    { label: "Pages", href: "/admin/pages", icon: FileText },
    { label: "SEO", href: "/admin/seo", icon: Search },
  ];

  return (
    <header className="adm-topnav">
      <div className="adm-topnav-inner">
        <Link href="/admin" className="adm-brand-group">
          <img src="/images/maximtrip-logo.jpg" alt="Maximtrip Admin" />

        </Link>

        <nav className="adm-nav-links" aria-label="Admin sections">
          {links.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`adm-nav-pill ${isActive ? "active" : ""}`}
              >
                <Icon size={14} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="adm-nav-actions">
          <Link href="/" target="_blank" className="adm-nav-util-btn">
            <Globe size={14} />
            <span>Website</span>
          </Link>
          <button
            type="button"
            onClick={() => auth.logout()}
            className="adm-nav-util-btn adm-nav-logout"
          >
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
