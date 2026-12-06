"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import {
  Plane,
  Building2,
  Phone,
  X,
  ClipboardEdit,
  Menu,
} from "lucide-react";

export default function Navbar({ onOpenEnquiry }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [activeNavTab, setActiveNavTab] = useState("holidays");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactPhone, setContactPhone] = useState("+91-9622289696");

  useEffect(() => {
    let active = true;
    api
      .getSettings()
      .then((res) => {
        if (active && res?.success && res.data?.phone) {
          setContactPhone(String(res.data.phone).trim());
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const telHref = `tel:${contactPhone.replace(/[^\d+]/g, "") || "+919622289696"}`;

  const handleTabClick = (tab) => {
    setActiveNavTab(tab);
    if (tab === "flights") {
      if (onOpenEnquiry) {
        onOpenEnquiry("Flight Booking Enquiry");
      } else {
        router.push("/#kashmir-packages");
      }
    } else {
      if (pathname !== "/") {
        router.push("/");
      } else {
        const el = document.getElementById("kashmir-packages");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handleQuickEnquiry = () => {
    if (onOpenEnquiry) {
      onOpenEnquiry("Get a Customized Holiday Package");
    } else {
      router.push("/#kashmir-packages");
    }
  };

  const handleSectionLink = (sectionId, fallbackHref) => {
    setMobileMenuOpen(false);
    if (pathname === "/") {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    router.push(fallbackHref);
  };

  const isPackagesActive =
    pathname.startsWith("/Holiday_Category") ||
    pathname.startsWith("/Holiday_Packages") ||
    pathname.startsWith("/package");
  const isDestinationsActive =
    pathname.startsWith("/allDestinations") ||
    pathname.startsWith("/Popular_Destinations") ||
    pathname.startsWith("/destination");
  const isBlogsActive =
    pathname.startsWith("/allBlogs") ||
    pathname.startsWith("/Travel_Blogs") ||
    pathname.startsWith("/blog");

  return (
    <>
      <header className="mt-navbar-header">
        <div className="mt-container mt-navbar-inner">
          {/* Left: Brand Logo + FLIGHTS | HOLIDAYS Pill Switcher */}
          <div className="mt-navbar-left">
            <Link href="/" className="mt-brand-logo" aria-label="Maximtrip Home">
              <img
                src="/images/maximtrip-logo.jpg"
                alt="Maximtrip - Fly More. Explore More."
                className="mt-navbar-logo-img"
              />
            </Link>

            <div className="mt-nav-switcher" role="tablist" aria-label="Travel services">
              <button
                type="button"
                role="tab"
                aria-selected={activeNavTab === "flights"}
                className={`mt-switch-tab ${activeNavTab === "flights" ? "active" : ""}`}
                onClick={() => handleTabClick("flights")}
              >
                <Plane size={14} strokeWidth={2.2} />
                <span>FLIGHTS</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeNavTab === "holidays"}
                className={`mt-switch-tab ${activeNavTab === "holidays" ? "active" : ""}`}
                onClick={() => handleTabClick("holidays")}
              >
                <Building2 size={14} strokeWidth={2.2} />
                <span>HOLIDAYS</span>
              </button>
            </div>
          </div>

          {/* Center: Clean Section Navigation Links */}
          <nav className="mt-nav-links" aria-label="Primary navigation">
            <Link
              href="/Holiday_Category/category?q=kashmir-tour-packages"
              className={`mt-nav-link ${isPackagesActive ? "active" : ""}`}
            >
              Packages
            </Link>
            <Link
              href="/allDestinations/index"
              className={`mt-nav-link ${isDestinationsActive ? "active" : ""}`}
            >
              Destinations
            </Link>
            <Link
              href="/allBlogs/blog"
              className={`mt-nav-link ${isBlogsActive ? "active" : ""}`}
            >
              Travel Blogs
            </Link>
            <button
              type="button"
              className="mt-nav-link"
              onClick={() => handleSectionLink("faq-section", "/#faq-section")}
            >
              FAQs
            </button>
          </nav>

          {/* Right: Phone Capsule + Quick Enquiry + Mobile Menu */}
          <div className="mt-navbar-right">
            <a href={telHref} className="mt-nav-phone">
              <span className="mt-nav-phone-circle">
                <Phone size={12} strokeWidth={2.4} />
              </span>
              <span>{contactPhone}</span>
            </a>

            <button
              type="button"
              className="mt-quick-enquiry-btn"
              onClick={handleQuickEnquiry}
            >
              <ClipboardEdit size={15} strokeWidth={2.2} />
              <span>Quick Enquiry</span>
            </button>

            <button
              type="button"
              className="mt-mobile-menu-toggle"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Quick Menu */}
        {mobileMenuOpen && (
          <div className="mt-mobile-drawer">
            <Link href="/" onClick={() => setMobileMenuOpen(false)}>
              Kashmir Holidays
            </Link>
            <Link
              href="/Holiday_Category/category?q=kashmir-tour-packages"
              onClick={() => setMobileMenuOpen(false)}
            >
              All Holiday Packages
            </Link>
            <Link
              href="/allDestinations/index"
              onClick={() => setMobileMenuOpen(false)}
            >
              Top Destinations
            </Link>
            <Link
              href="/allBlogs/blog"
              onClick={() => setMobileMenuOpen(false)}
            >
              Travel Blogs
            </Link>
            <button
              type="button"
              className="mt-mobile-link-btn"
              onClick={() => handleSectionLink("faq-section", "/#faq-section")}
            >
              FAQs
            </button>
            <a href={telHref} className="mt-mobile-phone-link">
              <Phone size={14} strokeWidth={2.3} />
              <span>{contactPhone}</span>
            </a>
            <button
              type="button"
              className="mt-mobile-enquire-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                handleQuickEnquiry();
              }}
            >
              Quick Enquiry
            </button>
          </div>
        )}
      </header>
    </>
  );
}
