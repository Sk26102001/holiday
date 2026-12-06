"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  BedDouble,
  Car,
  Building,
  ArrowRight,
  ClipboardEdit,
  MapPin,
} from "lucide-react";
import { HERO_SLIDES, SHOWCASE_PACKAGES, resolveImageUrl } from "@/lib/kashmirData";

function formatPackageToSlide(pkg, idx) {
  const headline = String(pkg.headline || "Kashmir Holiday Package").trim();
  const upperWords = headline.split(/\s+/);
  let title = upperWords[0].toUpperCase();
  let subtitle = upperWords.slice(1).join(" ") || pkg.subCategory || "Holiday Package";

  if (headline.toLowerCase().includes("honeymoon")) {
    title = "DAL LAKE";
    subtitle = pkg.subCategory || "Honeymoon Special";
  } else if (headline.toLowerCase().includes("gulmarg")) {
    title = "GULMARG";
    subtitle = pkg.subCategory || "Snow & Gondola Escape";
  } else if (headline.toLowerCase().includes("kashmir holiday")) {
    title = "KASHMIR";
    subtitle = "Holiday Package";
  }

  const eyebrows = ["Explore", "Discover", "Romantic"];
  return {
    id: pkg._id || pkg.slug || `slide-${idx}`,
    eyebrow: eyebrows[idx % eyebrows.length],
    title,
    subtitle,
    duration: (pkg.days || "4 Nights / 5 Days").replace(/\s*•\s*/g, " / "),
    transport: pkg.transportLabel || "Private Cab",
    stay: String(pkg.packageCategory || "").toLowerCase().includes("honeymoon")
      ? "Houseboat Stay"
      : "Hotel Stay",
    priceLabel: Number(pkg.bestPrice || 18999).toLocaleString("en-IN"),
    priceUnit: pkg.priceUnit || pkg.starting || "Per Person",
    image: resolveImageUrl(pkg.heroImage || pkg.featureImage, "/images/hero/hero-dal-lake.jpg"),
    targetHref: `/Holiday_Packages/package?q=${pkg.slug}`,
  };
}

export default function HeroSlider({ onOpenEnquiry }) {
  const router = useRouter();
  const [slideIdx, setSlideIdx] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [dbPackages, setDbPackages] = useState([]);
  const dropdownRef = useRef(null);

  useEffect(() => {
    async function loadHeroData() {
      try {
        const res = await api.getPackages({ limit: 30 });
        if (res.success && Array.isArray(res.data)) {
          const active = res.data.filter((p) => p.isActive !== false);
          if (active.length > 0) setDbPackages(active);
        }
      } catch (err) {
        console.error("Hero packages load warning:", err);
      }
    }
    loadHeroData();
  }, []);

  const slides = useMemo(() => {
    if (dbPackages.length === 0) return HERO_SLIDES;
    const sliderTagged = dbPackages.filter((p) => p.showInSlider === "Yes");
    const chosen = sliderTagged.length > 0 ? sliderTagged : dbPackages.slice(0, 3);
    // Prioritize flagship Kashmir Holiday Package first if present
    const ordered = [...chosen].sort((a, b) => {
      if (a.slug === "kashmir-holiday-package") return -1;
      if (b.slug === "kashmir-holiday-package") return 1;
      return 0;
    });
    return ordered.map(formatPackageToSlide);
  }, [dbPackages]);

  const dropdownPackages = useMemo(() => {
    return dbPackages.length > 0 ? dbPackages : SHOWCASE_PACKAGES;
  }, [dbPackages]);

  const currentSlide = slides[slideIdx % slides.length] || HERO_SLIDES[0];

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handlePrev = () => {
    setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setSlideIdx((prev) => (prev + 1) % slides.length);
  };

  const handleViewPackage = () => {
    router.push(currentSlide.targetHref || "/Holiday_Packages/package?q=kashmir-holiday-package");
  };

  const whatsappUrl =
    "https://api.whatsapp.com/send?phone=919622289696&text=" +
    encodeURIComponent(
      "Hello Maximtrip! I would like to know more about Kashmir Holiday Packages."
    );

  return (
    <section className="mt-hero-section">
      {/* Background Scenic Image + Sky Gradient */}
      <div
        className="mt-hero-bg-image"
        style={{ backgroundImage: `url(${currentSlide.image})` }}
      />
      <div className="mt-hero-sky-overlay" />

      {/* Top-Left Pink Cherry Blossom Floral Branch Accent (matching Image 4) */}

      {/* Left & Right Carousel Arrows */}
      <button
        type="button"
        className="mt-hero-arrow mt-hero-arrow-left"
        onClick={handlePrev}
        aria-label="Previous slide"
      >
        <ChevronLeft size={22} strokeWidth={2.5} />
      </button>

      <button
        type="button"
        className="mt-hero-arrow mt-hero-arrow-right"
        onClick={handleNext}
        aria-label="Next slide"
      >
        <ChevronRight size={22} strokeWidth={2.5} />
      </button>

      {/* Hero Foreground Content */}
      <div className="mt-container mt-hero-content">
        <div className="mt-hero-left-block">
          {/* Script "Explore" + delicate white mountain outline */}
          <div className="mt-hero-eyebrow-row">
            <span className="mt-hero-script-word">{currentSlide.eyebrow}</span>
            <svg
              className="mt-hero-mountain-line"
              viewBox="0 0 110 28"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 24 L26 6 L42 18 L64 4 L86 22 L95 14 L108 24"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M22 12 L26 14 L30 11 M59 10 L64 13 L69 9"
                stroke="#FFFFFF"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <h1 className="mt-hero-main-title">{currentSlide.title}</h1>
          <h2 className="mt-hero-sub-title">{currentSlide.subtitle}</h2>

          {/* Meta icons strip */}
          <div className="mt-hero-meta-strip">
            <span className="mt-hero-meta-item">
              <BedDouble size={16} strokeWidth={2} />
              <span>{currentSlide.duration}</span>
            </span>
            <span className="mt-hero-meta-sep">|</span>
            <span className="mt-hero-meta-item">
              <Car size={16} strokeWidth={2} />
              <span>{currentSlide.transport}</span>
            </span>
            <span className="mt-hero-meta-sep">|</span>
            <span className="mt-hero-meta-item">
              <Building size={16} strokeWidth={2} />
              <span>{currentSlide.stay}</span>
            </span>
          </div>

          {/* Slanted White Price Pill Card matching Image 4 */}
          <div className="mt-hero-price-pill-wrap">
            <div className="mt-hero-price-pill">
              <div className="mt-price-starting">
                <span>Starting</span>
                <span>From</span>
              </div>
              <div className="mt-price-amount">
                <span className="mt-rupee-sign">₹</span> {currentSlide.priceLabel}
              </div>
              <span className="mt-price-unit">{currentSlide.priceUnit}</span>
            </div>
          </div>

          {/* Orange View Package Pill CTA */}
          <div>
            <button
              type="button"
              className="mt-hero-cta-btn"
              onClick={handleViewPackage}
            >
              <span>View Package</span>
              <ArrowRight size={17} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>

      {/* Carousel Dots */}
      <div className="mt-hero-dots" role="tablist" aria-label="Hero slide pagination">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            className={`mt-hero-dot ${idx === (slideIdx % slides.length) ? "active" : ""}`}
            onClick={() => setSlideIdx(idx)}
            aria-label={`Slide ${idx + 1}`}
          />
        ))}
      </div>

      {/* Bottom Dock Tabs (Enquiry Now | Kashmir Holiday Packages v | WhatsApp) */}
      <div className="mt-hero-bottom-dock">
        <div className="mt-hero-dock-inner">
          <button
            type="button"
            className="mt-dock-tab mt-dock-enquiry"
            onClick={() => onOpenEnquiry && onOpenEnquiry("Customized Kashmir Holiday Package")}
          >
            <ClipboardEdit size={15} className="mt-dock-icon-blue" />
            <span>Enquiry Now</span>
          </button>

          <div className="mt-dock-center-wrap" ref={dropdownRef}>
            <button
              type="button"
              className="mt-dock-tab mt-dock-center"
              onClick={() => setDropdownOpen((prev) => !prev)}
            >
              <span>Kashmir Holiday Packages</span>
              <span className="mt-dock-chevron-box">
                <ChevronDown size={14} strokeWidth={3} />
              </span>
            </button>

            {dropdownOpen && (
              <div className="mt-dock-dropdown">
                <div className="mt-dock-dropdown-head">Quick Select Kashmir Package</div>
                {dropdownPackages.slice(0, 6).map((pkg) => (
                  <Link
                    key={pkg._id || pkg.slug}
                    href={`/Holiday_Packages/package?q=${pkg.slug}`}
                    className="mt-dock-dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <MapPin size={13} className="mt-text-orange" />
                    <span className="mt-dock-item-name">{pkg.headline}</span>
                    <span className="mt-dock-item-price">
                      ₹{Number(pkg.bestPrice).toLocaleString("en-IN")}
                    </span>
                  </Link>
                ))}
                <Link
                  href="/Holiday_Category/category?q=kashmir-tour-packages"
                  className="mt-dock-dropdown-all"
                  onClick={() => setDropdownOpen(false)}
                >
                  Browse All Kashmir Packages →
                </Link>
              </div>
            )}
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-dock-tab mt-dock-whatsapp"
          >
            <span>WhatsApp</span>
            <span className="mt-dock-wa-circle" aria-hidden="true">
              <svg viewBox="0 0 448 512" width="13" height="13" fill="#ffffff">
                <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
              </svg>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
