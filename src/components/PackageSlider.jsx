"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import {
  Crown,
  Gem,
  Flame,
  Heart,
  Calendar,
  MapPin,
  BedDouble,
  Binoculars,
  Car,
  Utensils,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  SHOWCASE_PACKAGES,
  parseRouteStops,
  resolveImageUrl,
} from "@/lib/kashmirData";

function getBadgeStyle(pkg, idx) {
  const explicit = pkg.badgeType;
  if (explicit) {
    return { type: explicit, text: pkg.badgeText || "Best Seller" };
  }
  const cat = `${pkg.packageCategory || ""} ${pkg.subCategory || ""} ${pkg.headline || ""}`.toLowerCase();
  if (cat.includes("honeymoon")) return { type: "honeymoon", text: "Honeymoon" };
  if (cat.includes("premium") || cat.includes("luxury")) return { type: "premium", text: "Premium" };
  if (pkg.featured === "Yes") return { type: "bestseller", text: "Best Seller" };
  const cycle = [
    { type: "bestseller", text: "Best Seller" },
    { type: "premium", text: "Premium" },
    { type: "trending", text: "Trending" },
    { type: "honeymoon", text: "Honeymoon" },
  ];
  return cycle[idx % cycle.length];
}

function BadgeIcon({ type }) {
  switch (type) {
    case "bestseller":
      return <Crown size={13} strokeWidth={2.5} />;
    case "premium":
      return <Gem size={13} strokeWidth={2.5} />;
    case "trending":
      return <Flame size={13} strokeWidth={2.5} />;
    case "honeymoon":
      return <Heart size={13} strokeWidth={2.5} fill="currentColor" />;
    default:
      return <Crown size={13} strokeWidth={2.5} />;
  }
}

export default function PackageSlider({ onOpenEnquiry }) {
  const router = useRouter();
  const [dbPackages, setDbPackages] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    async function loadPackages() {
      try {
        const res = await api.getPackages({ limit: 50 });
        if (res.success && Array.isArray(res.data)) {
          const active = res.data.filter((p) => p.isActive !== false);
          if (active.length > 0) setDbPackages(active);
        }
      } catch (err) {
        console.error("Failed to load packages:", err);
      }
    }
    loadPackages();
  }, []);

  const allPackages = useMemo(() => {
    if (dbPackages.length >= 4) {
      return dbPackages;
    }
    if (dbPackages.length > 0) {
      const existingSlugs = new Set(dbPackages.map((p) => p.slug));
      return [
        ...dbPackages,
        ...SHOWCASE_PACKAGES.filter((s) => !existingSlugs.has(s.slug)),
      ];
    }
    return SHOWCASE_PACKAGES;
  }, [dbPackages]);

  const cardsPerPage = 4;
  const totalPages = Math.max(3, Math.ceil(allPackages.length / cardsPerPage));

  const visiblePackages = useMemo(() => {
    const start = (currentPage * cardsPerPage) % allPackages.length;
    const list = [];
    for (let i = 0; i < Math.min(cardsPerPage, allPackages.length); i++) {
      list.push(allPackages[(start + i) % allPackages.length]);
    }
    return list;
  }, [allPackages, currentPage]);

  const handlePrev = () => {
    setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const handleNext = () => {
    setCurrentPage((prev) => (prev + 1) % totalPages);
  };

  return (
    <section className="mt-packages-section" id="kashmir-packages">
      <div className="mt-container">
        {/* Centered Header matching Image 3 */}
        <div className="mt-explore-header">
          <div className="mt-explore-top-row">
            {/* Mountain range illustration behind left */}
            {/* <svg
              className="mt-explore-mountain-art"
              viewBox="0 0 180 65"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 58 L38 14 L58 36 L82 6 L112 42 L134 20 L172 58 Z"
                fill="url(#mtPeakGrad)"
                stroke="#0B5ED7"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M38 14 L28 30 L38 26 L46 31 Z M82 6 L70 25 L82 21 L94 28 Z M134 20 L124 35 L134 31 L144 37 Z"
                fill="#FFFFFF"
              />
              <defs>
                <linearGradient id="mtPeakGrad" x1="88" y1="6" x2="88" y2="58" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#2B86F5" />
                  <stop offset="1" stopColor="#89C4FF" stopOpacity="0.25" />
                </linearGradient>
              </defs>
            </svg> */}

            <div className="mt-explore-pill-group">
              <span className="mt-blue-taper mt-blue-taper-left" aria-hidden="true" />
              <span className="mt-explore-pill">Explore</span>
              <span className="mt-blue-taper mt-blue-taper-right" aria-hidden="true" />
            </div>
          </div>

          {/* Twin green pine trees on right */}
          <div className="mt-explore-title-banner">
            <div className="mt-kashmir-ribbon-wrap">
              {/* Mountain range illustration behind Kashmir ribbon */}
              <svg
                className="mt-explore-mountain-art"
                viewBox="0 0 180 65"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 58 L38 14 L58 36 L82 6 L112 42 L134 20 L172 58 Z"
                  fill="url(#mtPeakGrad)"
                  stroke="#0B5ED7"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M38 14 L28 30 L38 26 L46 31 Z M82 6 L70 25 L82 21 L94 28 Z M134 20 L124 35 L134 31 L144 37 Z"
                  fill="#FFFFFF"
                />
                <defs>
                  <linearGradient id="mtPeakGrad" x1="88" y1="6" x2="88" y2="58" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#2B86F5" />
                    <stop offset="1" stopColor="#89C4FF" stopOpacity="0.25" />
                  </linearGradient>
                </defs>
              </svg>

              <span className="mt-kashmir-blue-ribbon">
                <span>Kashmir</span>
              </span>
            </div>

            <h2 className="mt-holiday-packages-heading">Holiday Packages</h2>

            {/* Twin green pine trees right after "Holiday Packages" */}
            <svg
              className="mt-explore-pines"
              viewBox="0 0 80 65"
              fill="none"
              aria-hidden="true"
            >
              {/* Left taller pine */}
              <polygon points="24,4 6,28 16,28 4,46 15,46 3,58 45,58 33,46 44,46 32,28 42,28" fill="#189B35" />
              <rect x="21" y="57" width="6" height="8" fill="#5D3A1A" />
              {/* Right shorter pine */}
              <polygon points="56,12 42,32 50,32 39,48 48,48 38,58 74,58 64,48 73,48 62,32 70,32" fill="#22AC3E" />
              <rect x="53" y="57" width="5" height="8" fill="#5D3A1A" />
            </svg>
          </div>

          {/* <div className="mt-explore-title-banner">
            <span className="mt-kashmir-blue-ribbon">
              <span>Kashmir</span>
            </span>
            <h2 className="mt-holiday-packages-heading">Holiday Packages</h2>
          </div> */}

          <div className="mt-explore-sub-row">
            <span className="mt-orange-wing mt-orange-wing-left" aria-hidden="true" />
            <p className="mt-explore-subtitle">
              Handpicked Kashmir tour packages for a perfect holiday experience
            </p>
            <span className="mt-orange-wing mt-orange-wing-right" aria-hidden="true" />
          </div>
        </div>

        {/* 4-Column Carousel Container */}
        <div className="mt-carousel-outer">
          <button
            type="button"
            className="mt-carousel-arrow mt-carousel-arrow-left"
            onClick={handlePrev}
            aria-label="Previous packages"
          >
            <ChevronLeft size={20} strokeWidth={2.4} />
          </button>

          <div className="mt-packages-grid">
            {visiblePackages.map((pkg, idx) => {
              const badge = getBadgeStyle(pkg, idx);
              const routeStops = parseRouteStops(pkg);
              const imgUrl = resolveImageUrl(pkg.featureImage, "/images/1img.jpg");
              const unitText =
                pkg.priceUnit ||
                (badge.type === "honeymoon" ? "Per Couple" : "Per Person");
              const formattedDays = String(pkg.days || "4 Nights • 5 Days").replace(
                /\s*\/\s*/g,
                " • "
              );

              return (
                <article
                  key={`${pkg._id || pkg.slug}-${idx}`}
                  className="mt-pkg-card"
                  onClick={() =>
                    router.push(`/Holiday_Packages/package?q=${pkg.slug}`)
                  }
                >
                  {/* Top Photo Area */}
                  <div className="mt-pkg-image-wrap">
                    <img
                      src={imgUrl}
                      alt={pkg.headline}
                      className="mt-pkg-image"
                    />
                    <span className={`mt-pkg-badge mt-pkg-badge-${badge.type}`}>
                      <BadgeIcon type={badge.type} />
                      <span>{badge.text}</span>
                    </span>

                    <span className="mt-pkg-duration-pill">
                      <Calendar size={13} className="mt-text-orange" />
                      <span>{formattedDays}</span>
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="mt-pkg-body">
                    <h3 className="mt-pkg-title" title={pkg.headline}>
                      {pkg.headline}
                    </h3>

                    {/* Route Location Pills */}
                    <div className="mt-pkg-route-pills">
                      {routeStops.map((stop, sIdx) => (
                        <span key={sIdx} className="mt-route-pill">
                          <MapPin size={11} className="mt-route-pin" />
                          <span>{stop}</span>
                        </span>
                      ))}
                    </div>

                    {/* 4-Column Amenity Bar */}
                    <div className="mt-pkg-amenities">
                      <div className="mt-amenity-item">
                        <BedDouble size={17} strokeWidth={1.9} />
                        <span>Stay</span>
                      </div>
                      <div className="mt-amenity-item">
                        <Binoculars size={17} strokeWidth={1.9} />
                        <span>Sightseeing</span>
                      </div>
                      <div className="mt-amenity-item">
                        <Car size={17} strokeWidth={1.9} />
                        <span>Transport</span>
                      </div>
                      <div className="mt-amenity-item">
                        <Utensils size={17} strokeWidth={1.9} />
                        <span>Meals</span>
                      </div>
                    </div>

                    {/* Price + View Details CTA */}
                    <div className="mt-pkg-footer">
                      <div className="mt-pkg-price-wrap">
                        <span className="mt-pkg-price-num">
                          ₹{Number(pkg.bestPrice || 11499).toLocaleString()}/-
                        </span>
                        <span className="mt-pkg-price-unit">{unitText}</span>
                      </div>

                      <button
                        type="button"
                        className="mt-pkg-details-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/Holiday_Packages/package?q=${pkg.slug}`);
                        }}
                      >
                        <span>View Details</span>
                        <ArrowRight size={14} strokeWidth={2.5} className="mt-text-orange" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <button
            type="button"
            className="mt-carousel-arrow mt-carousel-arrow-right"
            onClick={handleNext}
            aria-label="Next packages"
          >
            <ChevronRight size={20} strokeWidth={2.4} />
          </button>
        </div>

        {/* Bottom Pagination Dots */}
        <div className="mt-carousel-dots">
          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              className={`mt-carousel-dot ${idx === currentPage ? "active" : ""}`}
              onClick={() => setCurrentPage(idx)}
              aria-label={`Packages page ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
