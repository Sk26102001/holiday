"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { applyClientSeo } from "@/lib/seo";
import { handleDateContainerClick } from "@/lib/openDatePicker";
import Navbar from "@/components/Navbar";
import FaqSection from "@/components/FaqSection";
import Footer from "@/components/Footer";
import EnquiryModal from "@/components/EnquiryModal";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Calendar,
  Users,
  Car,
  Star,
  ClipboardEdit,
  User,
  Phone,
  Mail,
  ArrowRight,
  CheckCircle2,
  XCircle,
  FileText,
  CreditCard,
  Info,
  Ship,
  Mountain,
  Trees,
  CableCar,
  ClipboardList,
  Check,
  X,
  Images,
} from "lucide-react";
import {
  DEFAULT_PACKAGE_DETAIL,
  SHOWCASE_PACKAGES,
  resolveImageUrl,
} from "@/lib/kashmirData";

function splitHeroHeadline(headline) {
  const words = String(headline || "Kashmir Holiday Package")
    .trim()
    .split(/\s+/);
  if (words.length <= 1) return [words[0] || "Kashmir", ""];
  if (words.length === 2) return [words[0], words[1]];
  if (words.length === 3) return [words[0], `${words[1]} ${words[2]}`];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

function HighlightIcon({ icon }) {
  switch (icon) {
    case "boat":
      return <Ship size={26} strokeWidth={1.9} />;
    case "gondola":
      return <CableCar size={26} strokeWidth={1.9} />;
    case "mountain":
      return <Mountain size={26} strokeWidth={1.9} />;
    case "houseboat":
      return <Trees size={26} strokeWidth={1.9} />;
    default:
      return <Mountain size={26} strokeWidth={1.9} />;
  }
}

export default function PackageView({ initialSlug }) {
  const searchParams = useSearchParams();
  const slug = initialSlug || searchParams?.get("q") || "kashmir-holiday-package";

  const [dbPkg, setDbPkg] = useState(null);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");
  const [expandedDays, setExpandedDays] = useState({ 0: true });
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);

  // Quick Enquiry Inline Strip State
  const [quickForm, setQuickForm] = useState({
    fullName: "",
    mobile: "",
    email: "",
    travelDate: "",
    adults: "",
    children: "",
  });
  const [quickSubmitting, setQuickSubmitting] = useState(false);
  const [quickFeedback, setQuickFeedback] = useState(null);

  // Popup Enquiry Modal
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquiryTitle, setEnquiryTitle] = useState("Get a Customized Holiday Package");

  useEffect(() => {
    async function loadPackage() {
      if (!slug) return;
      try {
        const res = await api.getPackageBySlug(slug);
        const data = res.dataBySlug || res.data;
        if (res.success && data) {
          setDbPkg(data);
          applyClientSeo({
            metaTitle: data.metaTitle || data.headline,
            metaDescription: data.metaDescription || data.shortDescription,
            focusKeyword: data.focusKeyword,
            secondaryKeywords: data.metaKeywords,
            canonicalUrl: data.canonicalUrl,
            robots: data.robots,
            schemaMarkup: data.schemaMarkup || "TouristTrip",
            image: data.featureImage || data.heroImage,
            fallbackTitle: data.headline,
            fallbackDescription: data.shortDescription,
            fallbackPath: `/Holiday_Packages/package?q=${slug}`,
          });
          return;
        }
      } catch (err) {
        console.error("Failed to fetch package from DB:", err);
      }
      setDbPkg(null);
    }
    loadPackage();
  }, [slug]);

  const pkg = useMemo(() => {
    if (dbPkg) {
      const dbInclusions = Array.isArray(dbPkg.inclusions)
        ? dbPkg.inclusions
        : typeof dbPkg.inclusions === "string" && dbPkg.inclusions.trim()
          ? dbPkg.inclusions.split(",").map((s) => s.trim()).filter(Boolean)
          : DEFAULT_PACKAGE_DETAIL.inclusions;

      const dbExclusions = Array.isArray(dbPkg.exclusions)
        ? dbPkg.exclusions
        : typeof dbPkg.exclusions === "string" && dbPkg.exclusions.trim()
          ? dbPkg.exclusions.split(",").map((s) => s.trim()).filter(Boolean)
          : DEFAULT_PACKAGE_DETAIL.exclusions;

      const dbItinerary =
        Array.isArray(dbPkg.itinerary) && dbPkg.itinerary.length > 0
          ? dbPkg.itinerary.map((d, idx) => ({
            ...d,
            image:
              d.image ||
              DEFAULT_PACKAGE_DETAIL.itinerary[
                idx % DEFAULT_PACKAGE_DETAIL.itinerary.length
              ].image,
          }))
          : DEFAULT_PACKAGE_DETAIL.itinerary;

      const dbHighlights =
        Array.isArray(dbPkg.highlights_array) && dbPkg.highlights_array.length > 0
          ? dbPkg.highlights_array.slice(0, 4).map((h, i) => ({
            label: h,
            icon: ["boat", "gondola", "mountain", "houseboat"][i % 4],
          }))
          : DEFAULT_PACKAGE_DETAIL.highlightsList;

      const cardImg = resolveImageUrl(dbPkg.featureImage, "/images/packages/pkg-kashmir-holiday.jpg");
      const heroImg = resolveImageUrl(dbPkg.heroImage || cardImg, cardImg);
      const rawGallery =
        Array.isArray(dbPkg.galleryImages) && dbPkg.galleryImages.length > 0
          ? dbPkg.galleryImages.map((g) => resolveImageUrl(g, cardImg))
          : DEFAULT_PACKAGE_DETAIL.galleryImages;
      const gallery = Array.from(new Set([heroImg, cardImg, ...rawGallery]));

      return {
        ...DEFAULT_PACKAGE_DETAIL,
        ...dbPkg,
        featureImage: cardImg,
        heroImage: heroImg,
        galleryImages: gallery,
        inclusions: dbInclusions,
        exclusions: dbExclusions,
        itinerary: dbItinerary,
        highlightsList: dbHighlights,
        days: (dbPkg.days || "4 Nights / 5 Days").replace(/\s*•\s*/g, " / "),
        cityRoute:
          dbPkg.cityRoute ||
          dbPkg.location ||
          DEFAULT_PACKAGE_DETAIL.cityRoute,
        overview:
          dbPkg.overview ||
          dbPkg.longDescription ||
          DEFAULT_PACKAGE_DETAIL.overview,
        badgeText: dbPkg.badgeText || (dbPkg.featured === "Yes" ? "Best Seller" : "Best Deal"),
        starting: dbPkg.priceUnit || dbPkg.starting || "Per Person",
      };
    }

    const matchShowcase = SHOWCASE_PACKAGES.find((p) => p.slug === slug);
    if (matchShowcase) {
      const mainImg = resolveImageUrl(matchShowcase.featureImage, "/images/1img.jpg");
      return {
        ...DEFAULT_PACKAGE_DETAIL,
        headline: matchShowcase.headline,
        slug: matchShowcase.slug,
        days: matchShowcase.days.replace(/\s*•\s*/g, " / "),
        cityRoute: matchShowcase.cityRoute,
        location: matchShowcase.location,
        bestPrice: matchShowcase.bestPrice,
        starting: matchShowcase.priceUnit || "Per Person",
        badgeText: matchShowcase.badgeText || "Best Deal",
        featureImage: mainImg,
        galleryImages: [
          mainImg,
          ...DEFAULT_PACKAGE_DETAIL.galleryImages.filter((g) => g !== mainImg),
        ],
      };
    }

    return DEFAULT_PACKAGE_DETAIL;
  }, [dbPkg, slug]);

  const galleryThumbs = pkg.galleryImages.slice(0, 5);
  const extraCount = Math.max(9, pkg.galleryImages.length - 5);
  const dotSlides = pkg.galleryImages.slice(0, 7);

  const toggleDay = (idx) => {
    setExpandedDays((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const expandAllDays = () => {
    const next = {};
    pkg.itinerary.forEach((_, idx) => {
      next[idx] = true;
    });
    setExpandedDays(next);
  };

  const collapseAllDays = () => {
    setExpandedDays({});
  };

  const scrollToSection = (tabKey, sectionId) => {
    setActiveTab(tabKey);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleQuickSubmit = async (e) => {
    e.preventDefault();
    setQuickSubmitting(true);
    setQuickFeedback(null);

    const membersStr = `${quickForm.adults || "2"} Adults${quickForm.children ? `, ${quickForm.children} Children` : ""
      }`;

    const payload = {
      fullName: quickForm.fullName.trim(),
      mobile: quickForm.mobile.trim(),
      email: quickForm.email.trim(),
      date: quickForm.travelDate,
      members: membersStr,
      adults: quickForm.adults || "2",
      children: quickForm.children || "0",
      source: "quick-strip",
      distination: pkg.location || pkg.cityRoute || "Kashmir",
      packageName: pkg.headline,
    };

    try {
      const res = await api.createEnquiry(payload);
      if (res.success) {
        try {
          await api.sendEnquiryEmail(payload);
        } catch (err) {
          console.warn("Email warning:", err);
        }
        setQuickFeedback({
          type: "success",
          text: "Enquiry received! Our Kashmir holiday expert will call you shortly.",
        });
        setQuickForm({
          fullName: "",
          mobile: "",
          email: "",
          travelDate: "",
          adults: "",
          children: "",
        });
      } else {
        setQuickFeedback({
          type: "error",
          text: res.message || "Please fill in all required fields.",
        });
      }
    } catch {
      setQuickFeedback({
        type: "error",
        text: "Failed to submit enquiry. Please check connection.",
      });
    } finally {
      setQuickSubmitting(false);
    }
  };

  const whatsappUrl =
    "https://api.whatsapp.com/send?phone=919622289696&text=" +
    encodeURIComponent(
      `Hello Maximtrip! I'm interested in "${pkg.headline}" (${pkg.days}) starting at ₹${Number(
        pkg.bestPrice || 18999
      ).toLocaleString()}.`
    );

  return (
    <>
      <Navbar
        onOpenEnquiry={(t) => {
          setEnquiryTitle(t || pkg.headline);
          setIsEnquiryOpen(true);
        }}
      />

      <main className="mt-pd-page">
        {/* 1. Top Scenic Banner + Overlapping Thumbnail Shelf (Image 5 Top) */}
        <section className="mt-pd-hero">
          <div className="mt-pd-hero-visual">
            <div
              className="mt-pd-hero-bg"
              style={{
                backgroundImage: `url(${dotSlides[heroSlideIdx] || pkg.featureImage
                  })`,
              }}
            />
            <div className="mt-pd-hero-shade" />


          </div>

          <button
            type="button"
            className="mt-pd-hero-arrow mt-pd-hero-arrow-left"
            onClick={() =>
              setHeroSlideIdx(
                (prev) => (prev - 1 + dotSlides.length) % dotSlides.length
              )
            }
            aria-label="Previous photo"
          >
            <ChevronLeft size={20} strokeWidth={2.6} />
          </button>

          <button
            type="button"
            className="mt-pd-hero-arrow mt-pd-hero-arrow-right"
            onClick={() =>
              setHeroSlideIdx((prev) => (prev + 1) % dotSlides.length)
            }
            aria-label="Next photo"
          >
            <ChevronRight size={20} strokeWidth={2.6} />
          </button>

          <div className="mt-container mt-pd-hero-content">
            {(() => {
              const [line1, line2] = splitHeroHeadline(pkg.headline);
              return (
                <div className="mt-pd-hero-title-group">
                  <svg
                    className="mt-pd-mountain-crest"
                    viewBox="0 0 130 30"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 26 L34 6 L52 19 L74 3 L102 24 L112 15 L126 26"
                      stroke="#FFFFFF"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M30 13 L34 16 L39 12 M69 10 L74 13 L80 9"
                      stroke="#FFFFFF"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>

                  <div className="mt-pd-hero-brush-wrap">
                    <svg
                      className="mt-pd-brush-svg"
                      viewBox="0 0 420 120"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M28 14 C115 6, 305 6, 392 14 C408 16, 412 28, 398 34 C415 44, 418 64, 400 74 C412 88, 405 106, 386 108 C295 116, 125 116, 34 108 C12 106, 6 92, 18 80 C2 70, 4 50, 22 42 C8 30, 12 16, 28 14 Z"
                        fill="#FFEE1F"
                      />
                      <path
                        d="M6 26 H34 M386 24 H416 M2 60 H26 M392 58 H418 M10 92 H38 M382 94 H412"
                        stroke="#FFEE1F"
                        strokeWidth="6"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="mt-pd-hero-brush-text">
                      <span className="mt-pd-brush-line1">{line1}</span>
                      {line2 && <span className="mt-pd-brush-line2">{line2}</span>}
                    </div>
                  </div>

                  <div className="mt-pd-hero-duration-wrap">
                    <svg
                      className="mt-pd-duration-swirl"
                      viewBox="0 0 280 62"
                      fill="none"
                      aria-hidden="true"
                    >
                      <ellipse
                        cx="140"
                        cy="31"
                        rx="126"
                        ry="25"
                        stroke="rgba(255,255,255,0.65)"
                        strokeWidth="1.6"
                      />
                    </svg>
                    <div className="mt-pd-hero-duration-badge">{pkg.days}</div>
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="mt-pd-hero-dots">
            {dotSlides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`mt-hero-dot ${idx === heroSlideIdx ? "active" : ""}`}
                onClick={() => setHeroSlideIdx(idx)}
                aria-label={`Photo ${idx + 1}`}
              />
            ))}
          </div>
        </section>

        {/* Main Content Container */}
        <div className="mt-container mt-pd-main-container">
          {/* Overlapping White Gallery Thumbnails Shelf (Image 5) */}
          <div className="mt-pd-thumbs-anchor">
            <div className="mt-pd-thumbs-shelf">
              <div className="mt-pd-thumbs-strip">
                {galleryThumbs.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`mt-pd-thumb-btn ${heroSlideIdx === idx ? "active" : ""}`}
                    onClick={() => setHeroSlideIdx(idx)}
                  >
                    <img src={img} alt={`${pkg.headline} view ${idx + 1}`} />
                  </button>
                ))}
                <button
                  type="button"
                  className="mt-pd-thumb-more"
                  onClick={() => setGalleryModalOpen(true)}
                >
                  <img src={pkg.galleryImages[5] || pkg.featureImage} alt="More photos" />
                  <span className="mt-pd-thumb-more-overlay">
                    <strong>+{extraCount}</strong>
                    <small>More Photos</small>
                  </span>
                </button>
              </div>
            </div>
          </div>
          {/* 2. Summary Card (Image 5) */}
          <section className="mt-pd-summary-card">
            <div className="mt-pd-summary-left">
              <h1 className="mt-pd-headline">
                <span className="mt-yellow-brush">{pkg.headline}</span>
              </h1>
              <p className="mt-pd-route-line">{pkg.cityRoute}</p>

              <div className="mt-pd-info-chips">
                <span className="mt-pd-chip">
                  <Calendar size={20} className="mt-text-blue" />
                  <span>{pkg.days}</span>
                </span>
                <span className="mt-pd-chip">
                  <Users size={20} className="mt-text-blue" />
                  <span>{pkg.groupSize || "2 to 12 People"}</span>
                </span>
                <span className="mt-pd-chip">
                  <Car size={20} className="mt-text-blue" />
                  <span>{pkg.transportLabel || "Private Vehicle"}</span>
                </span>
              </div>
            </div>

            <div className="mt-pd-summary-right">
              <div className="mt-pd-price-deal-row">
                <div className="mt-pd-price-block">
                  <span className="mt-pd-starting-label">Only Starting from</span>
                  <div className="mt-pd-price-figure">
                    <strong>₹ {Number(pkg.bestPrice || 18999).toLocaleString()}</strong>
                    <span>{pkg.starting || "Per Person"}</span>
                  </div>
                </div>

                <span className="mt-pd-best-deal-badge">
                  <span className="mt-best-deal-star">
                    <Star size={11} fill="#FF6200" color="#FF6200" />
                  </span>
                  <span>{pkg.badgeText || "Best Deal"}</span>
                </span>
              </div>

              <div className="mt-pd-cta-pair">
                <button
                  type="button"
                  className="mt-pd-enquiry-btn"
                  onClick={() => {
                    setEnquiryTitle(`Enquire: ${pkg.headline}`);
                    setIsEnquiryOpen(true);
                  }}
                >
                  <ClipboardEdit size={18} />
                  <span>Enquiry Now</span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-pd-whatsapp-btn"
                >
                  <span className="mt-pd-wa-icon">
                    <svg viewBox="0 0 448 512" width="17" height="17" fill="currentColor">
                      <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
                    </svg>
                  </span>
                  <span>WhatsApp Now</span>
                </a>
              </div>
            </div>
          </section>

          {/* 3. 4-Tab Anchor Navigation Bar */}
          <nav className="mt-pd-tabs-bar" aria-label="Package sections">
            <button
              type="button"
              className={`mt-pd-tab ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => scrollToSection("overview", "pd-overview")}
            >
              <ClipboardList size={16} />
              <span>Package Overview</span>
            </button>
            <button
              type="button"
              className={`mt-pd-tab ${activeTab === "itinerary" ? "active" : ""}`}
              onClick={() => scrollToSection("itinerary", "pd-itinerary")}
            >
              <Calendar size={16} />
              <span>Itinerary</span>
            </button>
            <button
              type="button"
              className={`mt-pd-tab ${activeTab === "inclusions" ? "active" : ""}`}
              onClick={() => scrollToSection("inclusions", "pd-inclusions")}
            >
              <CheckCircle2 size={16} />
              <span>Inclusions &amp; Exclusions</span>
            </button>
            <button
              type="button"
              className={`mt-pd-tab ${activeTab === "terms" ? "active" : ""}`}
              onClick={() => scrollToSection("terms", "pd-terms")}
            >
              <FileText size={16} />
              <span>Terms &amp; Conditions</span>
            </button>
          </nav>

          {/* 4. Package Overview + Trip Highlights Card */}
          <section className="mt-pd-overview-card" id="pd-overview">
            <div className="mt-pd-overview-left">
              <h2 className="mt-pd-bar-heading">Package Overview</h2>
              <div
                className="mt-pd-overview-text"
                dangerouslySetInnerHTML={{ __html: pkg.overview }}
              />
            </div>

            <div className="mt-pd-overview-right">
              <h2 className="mt-pd-bar-heading">Trip Highlights</h2>
              <div className="mt-pd-highlights-grid">
                {pkg.highlightsList.map((hl, idx) => (
                  <div key={idx} className="mt-pd-highlight-box">
                    <span className="mt-pd-highlight-icon">
                      <HighlightIcon icon={hl.icon} />
                    </span>
                    <span className="mt-pd-highlight-label">{hl.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 5. Royal Blue Quick Enquiry Inline Strip */}
          <section className="mt-pd-quick-enquiry">
            <div className="mt-qe-left">
              <div className="mt-qe-icon-box">
                <ClipboardList size={32} strokeWidth={1.8} />
              </div>
              <div>
                <h2>Quick Enquiry</h2>
                <p>
                  Plan your Kashmir Holiday with us.
                  <br />
                  Get the best price and personalized quote.
                </p>
              </div>
            </div>

            <form className="mt-qe-form" onSubmit={handleQuickSubmit}>
              <div className="mt-qe-input-wrap">
                <User size={15} className="mt-qe-input-icon" />
                <input
                  type="text"
                  placeholder="Your Name"
                  value={quickForm.fullName}
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, fullName: e.target.value })
                  }
                  required
                />
              </div>

              <div className="mt-qe-input-wrap">
                <Phone size={15} className="mt-qe-input-icon" />
                <span className="mt-qe-prefix">+91</span>
                <input
                  type="tel"
                  placeholder="Mobile Number"
                  value={quickForm.mobile}
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, mobile: e.target.value })
                  }
                  required
                />
              </div>

              <div className="mt-qe-input-wrap mt-qe-span-2">
                <Mail size={15} className="mt-qe-input-icon" />
                <input
                  type="email"
                  placeholder="Your Email"
                  value={quickForm.email}
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, email: e.target.value })
                  }
                  required
                />
              </div>

              <div className="mt-qe-input-wrap mt-qe-date-wrap" onClick={handleDateContainerClick}>
                <Calendar size={15} className="mt-qe-input-icon" />
                <input
                  type={quickForm.travelDate ? "date" : "text"}
                  onFocus={(e) => (e.currentTarget.type = "date")}
                  onBlur={(e) => {
                    if (!e.currentTarget.value) e.currentTarget.type = "text";
                  }}
                  placeholder="Travel Date"
                  value={quickForm.travelDate}
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, travelDate: e.target.value })
                  }
                  required
                />
              </div>

              <div className="mt-qe-input-wrap">
                <Users size={15} className="mt-qe-input-icon" />
                <input
                  type="number"
                  min="1"
                  placeholder="No. of Adults"
                  value={quickForm.adults}
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, adults: e.target.value })
                  }
                  required
                />
              </div>

              <div className="mt-qe-input-wrap">
                <Users size={15} className="mt-qe-input-icon" />
                <input
                  type="number"
                  min="0"
                  placeholder="No. of Children"
                  value={quickForm.children}
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, children: e.target.value })
                  }
                />
              </div>

              <button
                type="submit"
                className="mt-qe-submit-btn"
                disabled={quickSubmitting}
              >
                <span>{quickSubmitting ? "Sending..." : "Send Enquiry"}</span>
                <ArrowRight size={15} strokeWidth={2.5} />
              </button>

              {quickFeedback && (
                <div className={`mt-qe-feedback ${quickFeedback.type}`}>
                  {quickFeedback.text}
                </div>
              )}
            </form>
          </section>

          {/* 6. Day Wise Itinerary Card */}
          <section className="mt-pd-itinerary-card" id="pd-itinerary">
            <div className="mt-pd-itin-header">
              <div className="mt-pd-itin-title-wrap">
                <Calendar size={20} className="mt-text-blue" />
                <h2>Day Wise Itinerary ({pkg.days})</h2>
              </div>
              <div className="mt-pd-itin-controls">
                <button type="button" onClick={expandAllDays}>
                  Expand All
                </button>
                <span>|</span>
                <button type="button" onClick={collapseAllDays}>
                  Collapse All
                </button>
              </div>
            </div>

            <div className="mt-pd-days-list">
              {pkg.itinerary.map((day, idx) => {
                const isOpen = !!expandedDays[idx];
                const dayLabel = `Day ${day.day || idx + 1}`;
                const dayPhoto = resolveImageUrl(
                  day.image,
                  DEFAULT_PACKAGE_DETAIL.itinerary[
                    idx % DEFAULT_PACKAGE_DETAIL.itinerary.length
                  ].image
                );

                return (
                  <div
                    key={idx}
                    className={`mt-pd-day-item ${isOpen ? "open" : ""}`}
                  >
                    <button
                      type="button"
                      className="mt-pd-day-summary"
                      onClick={() => toggleDay(idx)}
                      aria-expanded={isOpen}
                    >
                      <div className="mt-pd-day-left">
                        <span className="mt-pd-day-pill">{dayLabel}</span>
                        <span className="mt-pd-day-title">{day.title}</span>
                      </div>

                      {!isOpen && (
                        <span className="mt-pd-day-preview">
                          {day.description}
                        </span>
                      )}

                      <span className="mt-pd-day-chevron">
                        {isOpen ? (
                          <ChevronUp size={19} strokeWidth={2.3} />
                        ) : (
                          <ChevronDown size={19} strokeWidth={2.3} />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="mt-pd-day-body">
                        <div className="mt-pd-day-photo">
                          <img src={dayPhoto} alt={day.title} />
                        </div>
                        <div className="mt-pd-day-desc">
                          <p>{day.description}</p>
                          {(day.accommodation ||
                            (Array.isArray(day.meals) && day.meals.length > 0)) && (
                              <div className="mt-pd-day-extras">
                                {day.accommodation && (
                                  <span className="mt-pd-extra-tag">
                                    Stay: {day.accommodation}
                                  </span>
                                )}
                                {Array.isArray(day.meals) && day.meals.length > 0 && (
                                  <span className="mt-pd-extra-tag">
                                    Meals: {day.meals.join(", ")}
                                  </span>
                                )}
                              </div>
                            )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 7. Package Inclusions & Exclusions Side-by-Side */}
          <section className="mt-pd-inc-exc-grid" id="pd-inclusions">
            {/* Inclusions */}
            <div className="mt-pd-inc-card">
              <div className="mt-pd-inc-header">
                <span className="mt-inc-circle">
                  <Check size={14} strokeWidth={3} />
                </span>
                <h3>Package Inclusions</h3>
              </div>
              <ul className="mt-pd-inc-list">
                {pkg.inclusions.map((item, idx) => (
                  <li key={idx}>
                    <span className="mt-inc-dot">
                      <Check size={11} strokeWidth={3} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Exclusions */}
            <div className="mt-pd-exc-card">
              <div className="mt-pd-exc-header">
                <span className="mt-exc-circle">
                  <X size={14} strokeWidth={3} />
                </span>
                <h3>Package Exclusions</h3>
              </div>
              <ul className="mt-pd-exc-list">
                {pkg.exclusions.map((item, idx) => (
                  <li key={idx}>
                    <span className="mt-exc-dot">
                      <X size={11} strokeWidth={3} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 8. Terms & Conditions 4-Column Card */}
          <section className="mt-pd-terms-card" id="pd-terms">
            <div className="mt-pd-terms-header">
              <FileText size={20} className="mt-text-blue" />
              <h2>Terms &amp; Conditions</h2>
            </div>

            {dbPkg?.termsAndConditions &&
              /<[a-z][\s\S]*>/i.test(dbPkg.termsAndConditions) ? (
              <div
                className="mt-pd-custom-terms"
                dangerouslySetInnerHTML={{ __html: dbPkg.termsAndConditions }}
              />
            ) : (
              <div className="mt-pd-terms-grid">
                {DEFAULT_PACKAGE_DETAIL.termsColumns.map((col, idx) => {
                  let items = col.items;
                  if (idx === 0 && dbPkg?.termsAndConditions?.trim()) {
                    const parsed = dbPkg.termsAndConditions
                      .split(/\.(?:\s+|$)|\n/)
                      .map((s) => s.trim())
                      .filter(Boolean);
                    if (parsed.length > 0) items = parsed.slice(0, 4).map((s) => (s.endsWith(".") ? s : `${s}.`));
                  } else if (idx === 1 && dbPkg?.cancellationPolicies?.trim()) {
                    const parsed = dbPkg.cancellationPolicies
                      .split(/\.(?:\s+|$)|\n/)
                      .map((s) => s.trim())
                      .filter(Boolean);
                    if (parsed.length > 0) items = parsed.slice(0, 4).map((s) => (s.endsWith(".") ? s : `${s}.`));
                  }
                  return (
                    <div key={idx} className="mt-pd-terms-col">
                      <h4>
                        {col.icon === "payment" && (
                          <CreditCard size={15} className="mt-text-blue" />
                        )}
                        {col.icon === "cancel" && (
                          <XCircle size={15} className="mt-text-blue" />
                        )}
                        {col.icon === "notes" && (
                          <Info size={15} className="mt-text-blue" />
                        )}
                        {col.icon === "other" && (
                          <FileText size={15} className="mt-text-blue" />
                        )}
                        <span>{col.title}</span>
                      </h4>
                      <ul>
                        {items.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* 9. Shared FAQ Section + Footer */}
        <FaqSection />
      </main>

      <Footer
        onOpenEnquiry={(t) => {
          setEnquiryTitle(t || pkg.headline);
          setIsEnquiryOpen(true);
        }}
      />

      {/* Enquiry Form Modal (Image 1) */}
      <EnquiryModal
        isOpen={isEnquiryOpen}
        title={enquiryTitle}
        defaultDestination={pkg.location || "Kashmir"}
        onClose={() => setIsEnquiryOpen(false)}
      />

      {/* Photo Gallery Lightbox Modal */}
      {galleryModalOpen && (
        <div
          className="mt-modal-backdrop"
          onClick={() => setGalleryModalOpen(false)}
        >
          <div
            className="mt-gallery-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mt-gallery-modal-head">
              <h3>
                <Images size={18} /> {pkg.headline} — Photo Gallery
              </h3>
              <button
                type="button"
                className="mt-modal-close-x"
                onClick={() => setGalleryModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-gallery-modal-grid">
              {pkg.galleryImages.map((img, idx) => (
                <div
                  key={idx}
                  className="mt-gallery-modal-item"
                  onClick={() => {
                    if (idx < dotSlides.length) setHeroSlideIdx(idx);
                    setGalleryModalOpen(false);
                  }}
                >
                  <img src={img} alt={`Kashmir tour photo ${idx + 1}`} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
