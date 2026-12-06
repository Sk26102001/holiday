"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { applyClientSeo } from "@/lib/seo";
import Navbar from "@/components/Navbar";
import FaqSection from "@/components/FaqSection";
import Footer from "@/components/Footer";
import PackageCard from "@/components/PackageCard";
import EnquiryModal from "@/components/EnquiryModal";
import WhatsAppButton from "@/components/WhatsAppButton";
import { ChevronRight, ChevronDown, ChevronUp, Star, SlidersHorizontal } from "lucide-react";
import { SHOWCASE_PACKAGES, resolveImageUrl } from "@/lib/kashmirData";

export default function CategoryView({ initialSlug }) {
  const searchParams = useSearchParams();
  const slug = initialSlug || searchParams?.get("q") || "kashmir-tour-packages";

  const [category, setCategory] = useState(null);
  const [allPackages, setAllPackages] = useState([]);
  const [isExpanded, setIsExpanded] = useState(false);

  const [priceMax, setPriceMax] = useState(35000);
  const [highestPrice, setHighestPrice] = useState(35000);
  const [selectedDurations, setSelectedDurations] = useState([]);
  const [selectedRatings, setSelectedRatings] = useState([]);
  const [selectedRoutes, setSelectedRoutes] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);

  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquiryTitle, setEnquiryTitle] = useState("Get a Customized Holiday Package");

  useEffect(() => {
    async function loadCategory() {
      if (!slug) return;
      try {
        const res = await api.getCategoryBySlug(slug);
        const cat = res.dataBySlug || res.data;
        if (res.success && cat) {
          setCategory(cat);
          applyClientSeo({
            metaTitle: cat.metaTitle || cat.categoryName,
            metaDescription: cat.metaDiscription || cat.headline,
            focusKeyword: cat.focusKeyword,
            secondaryKeywords: cat.metaKeywords,
            canonicalUrl: cat.canonicalUrl,
            robots: cat.robots,
            schemaMarkup: cat.schemaMarkup || "CollectionPage",
            image: cat.image,
            fallbackTitle: cat.categoryName,
            fallbackDescription: cat.headline,
            fallbackPath: `/Holiday_Category/category?q=${slug}`,
          });
        }
      } catch (err) {
        console.error("Failed to load category:", err);
      }
    }
    loadCategory();
  }, [slug]);

  useEffect(() => {
    async function loadCategoryPackages() {
      try {
        const res = await api.getPackages();
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          const activeList = res.data.filter((p) => p.isActive !== false);
          let matching = activeList;

          if (category?.categoryName) {
            const catName = category.categoryName.toLowerCase().trim();
            const filtered = activeList.filter((pkg) => {
              const pCat = (pkg.packageCategory || pkg.category || "").toLowerCase().trim();
              const pLoc = (pkg.location || "").toLowerCase().trim();
              return (
                pCat === catName ||
                pCat.includes(catName) ||
                catName.includes(pCat) ||
                (pLoc && catName.includes(pLoc))
              );
            });
            if (filtered.length > 0) matching = filtered;
          }

          if (matching.length > 0) {
            setAllPackages(matching);
            const prices = matching.map((p) => p.bestPrice).filter(Boolean);
            const max = prices.length ? Math.max(...prices) : 35000;
            setHighestPrice(max);
            setPriceMax(max);
            return;
          }
        }
      } catch (err) {
        console.error("Failed to load packages:", err);
      }
      setAllPackages(SHOWCASE_PACKAGES);
      const prices = SHOWCASE_PACKAGES.map((p) => p.bestPrice);
      const max = Math.max(...prices);
      setHighestPrice(max);
      setPriceMax(max);
    }
    loadCategoryPackages();
  }, [category]);

  const uniqueDurations = useMemo(
    () => [...new Set(allPackages.map((p) => p.days).filter(Boolean))],
    [allPackages]
  );
  const uniqueRoutes = useMemo(
    () => [...new Set(allPackages.map((p) => p.cityRoute).filter(Boolean))],
    [allPackages]
  );
  const uniqueLocations = useMemo(
    () => [...new Set(allPackages.map((p) => p.location).filter(Boolean))],
    [allPackages]
  );

  const handleCheckboxToggle = (setter, item) => {
    setter((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const filteredPackages = useMemo(() => {
    return allPackages.filter((pkg) => {
      if (pkg.bestPrice && pkg.bestPrice > priceMax) return false;
      if (selectedDurations.length > 0 && !selectedDurations.includes(pkg.days)) return false;
      if (selectedRatings.length > 0) {
        const r = parseInt(String(pkg.rating || "5").trim(), 10) || 5;
        if (!selectedRatings.includes(r)) return false;
      }
      if (selectedRoutes.length > 0 && !selectedRoutes.includes(pkg.cityRoute)) return false;
      if (selectedLocations.length > 0 && !selectedLocations.includes(pkg.location)) return false;
      return true;
    });
  }, [allPackages, priceMax, selectedDurations, selectedRatings, selectedRoutes, selectedLocations]);

  const handleOpenEnquiry = (title = "Get a Customized Holiday Package") => {
    setEnquiryTitle(title);
    setIsEnquiryOpen(true);
  };

  return (
    <>
      <Navbar onOpenEnquiry={handleOpenEnquiry} />

      <main className="mt-subpage-main">
        <div className="mt-container">
          <nav className="mt-breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={14} />
            <span>{category?.categoryName || "Kashmir Holiday Packages"}</span>
          </nav>

          <section className="mt-cat-banner-card">
            <div className="mt-cat-banner-head">
              <h1>
                {category?.categoryName || "Kashmir Holiday Packages"}{" "}
                <span className="mt-cat-count">
                  ({allPackages.length} Package{allPackages.length !== 1 ? "s" : ""})
                </span>
              </h1>
            </div>

            <div className="mt-cat-banner-body">
              <div
                className="mt-cat-desc"
                style={{
                  maxHeight: isExpanded ? "none" : "105px",
                  overflow: "hidden",
                }}
                dangerouslySetInnerHTML={{
                  __html:
                    category?.detail ||
                    "<p>Explore our handpicked Kashmir tour packages covering Srinagar, Dal Lake houseboats, Gulmarg Gondola, Pahalgam, Sonmarg, and Doodhpathri with verified stays and private cab transfers.</p>",
                }}
              />
              {category?.image && (
                <img
                  src={resolveImageUrl(category.image, "/images/1img.jpg")}
                  alt={category.categoryName}
                  className="mt-cat-banner-img"
                />
              )}
            </div>

            <button
              type="button"
              className="mt-cat-read-toggle"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <span>{isExpanded ? "Read Less" : "Read More"}</span>
              {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
          </section>

          <div className="mt-cat-grid">
            <aside className="mt-filter-card">
              <div className="mt-filter-head">
                <SlidersHorizontal size={18} className="mt-text-blue" />
                <h2>Filters</h2>
              </div>

              <h3>Max Budget</h3>
              <div className="mt-filter-range-labels">
                <span>₹1,000</span>
                <span>₹{priceMax.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="1000"
                max={highestPrice}
                value={priceMax}
                onChange={(e) => setPriceMax(Number(e.target.value))}
                className="mt-range-slider"
              />
              <p className="mt-filter-sub">Approx price per person</p>

              <h3>Tour Duration</h3>
              <div className="mt-filter-list">
                {uniqueDurations.map((d) => (
                  <label key={d}>
                    <input
                      type="checkbox"
                      checked={selectedDurations.includes(d)}
                      onChange={() => handleCheckboxToggle(setSelectedDurations, d)}
                    />
                    <span>{d}</span>
                  </label>
                ))}
              </div>

              <h3>Hotel Rating</h3>
              <div className="mt-filter-list">
                {[5, 4, 3].map((stars) => (
                  <label key={stars}>
                    <input
                      type="checkbox"
                      checked={selectedRatings.includes(stars)}
                      onChange={() => handleCheckboxToggle(setSelectedRatings, stars)}
                    />
                    <span>{stars} Star</span>
                    <span className="mt-inline-stars">
                      {[...Array(stars)].map((_, i) => (
                        <Star key={i} size={12} fill="#FF8A00" color="#FF8A00" />
                      ))}
                    </span>
                  </label>
                ))}
              </div>

              {uniqueRoutes.length > 0 && (
                <>
                  <h3>Route / Destinations</h3>
                  <div className="mt-filter-list">
                    {uniqueRoutes.map((route) => (
                      <label key={route}>
                        <input
                          type="checkbox"
                          checked={selectedRoutes.includes(route)}
                          onChange={() => handleCheckboxToggle(setSelectedRoutes, route)}
                        />
                        <span>{route}</span>
                      </label>
                    ))}
                  </div>
                </>
              )}

              {uniqueLocations.length > 0 && (
                <>
                  <h3>Primary Location</h3>
                  <div className="mt-filter-list">
                    {uniqueLocations.map((loc) => (
                      <label key={loc}>
                        <input
                          type="checkbox"
                          checked={selectedLocations.includes(loc)}
                          onChange={() => handleCheckboxToggle(setSelectedLocations, loc)}
                        />
                        <span>{loc}</span>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </aside>

            <div className="mt-cat-results">
              {filteredPackages.length === 0 ? (
                <div className="mt-empty-card">
                  <h3>No packages match your current filter selection.</h3>
                  <p>Try adjusting your budget slider or clearing duration filters.</p>
                </div>
              ) : (
                filteredPackages.map((pkg) => (
                  <PackageCard
                    key={pkg._id || pkg.slug}
                    pkg={pkg}
                    onOpenEnquiry={handleOpenEnquiry}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        <FaqSection />
      </main>

      <WhatsAppButton />
      <Footer onOpenEnquiry={handleOpenEnquiry} />

      <EnquiryModal
        isOpen={isEnquiryOpen}
        title={enquiryTitle}
        onClose={() => setIsEnquiryOpen(false)}
      />
    </>
  );
}
