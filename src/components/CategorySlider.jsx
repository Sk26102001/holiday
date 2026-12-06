"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

import {
  Heart,
  Mountain,
  Palmtree,
  Users,
  Compass,
  Landmark,
  Plane,
  ArrowRight,
} from "lucide-react";

const CATEGORY_ICONS = [
  { iconComponent: Heart, title: "Honeymoon Packages", image: "/images/1img.jpg", slug: "honeymoon-special" },
  { iconComponent: Mountain, title: "Hill Station Packages", image: "/images/2img.jpg", slug: "kashmir-tour-packages" },
  { iconComponent: Palmtree, title: "Beach Holidays", image: "/images/1img.jpg", slug: "kashmir-tour-packages" },
  { iconComponent: Users, title: "Family Packages", image: "/images/2img.jpg", slug: "kashmir-tour-packages" },
  { iconComponent: Compass, title: "Adventure Trips", image: "/images/1img.jpg", slug: "ladakh-tour-packages" },
  { iconComponent: Landmark, title: "Spiritual Tours", image: "/images/2img.jpg", slug: "kashmir-tour-packages" },
];

export default function CategorySlider({ onOpenEnquiry }) {
  const router = useRouter();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.getCategories();
        if (res.success && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error("Failed to load categories:", err);
      }
    }
    loadCategories();
  }, []);

  const handleCategoryClick = (slug) => {
    router.push(`/Holiday_Category/category?q=${slug}`);
  };

  // Combine loaded dynamic categories with reference categories, limited to 4 cards
  const displayCategories = (categories.length > 0
    ? categories.map((cat, idx) => ({
        iconComponent: CATEGORY_ICONS[idx % CATEGORY_ICONS.length].iconComponent,
        title: cat.categoryName,
        image: cat.image || CATEGORY_ICONS[idx % CATEGORY_ICONS.length].image,
        slug: cat.Slug || cat.slug,
      }))
    : CATEGORY_ICONS
  ).slice(0, 4);

  return (
    <section className="clone-categories-section" id="holiday-category">
      <div className="clone-container">
        {/* Section Header */}
        <div className="clone-section-header">
          <div className="section-title-wrap">
            <span className="section-red-icon">
              <Plane size={20} strokeWidth={2.5} />
            </span>
            <h2 className="section-heading-text">Popular Holiday Categories</h2>
          </div>
          <Link href="/Holiday_Category/category?q=kashmir-tour-packages" className="section-view-all-link">
            <span>View All</span>
            <ArrowRight size={14} className="arrow-sym" />
          </Link>
        </div>

        {/* 4-Column Card Grid Matching Featured Packages */}
        <div className="clone-categories-grid">
          {displayCategories.map((cat, idx) => {
            const IconComp = cat.iconComponent || Heart;
            return (
              <div
                key={idx}
                className="clone-category-card"
                onClick={() => handleCategoryClick(cat.slug)}
              >
                {/* Card Top Image */}
                <div
                  className="category-card-image-box"
                  style={{ backgroundImage: `url(${cat.image})` }}
                >
                  {/* Category Type Badge */}
                  <span className="category-tag-badge">
                    <IconComp size={12} strokeWidth={2.5} />
                    <span>Holiday Category</span>
                  </span>
                </div>

                {/* Card Body */}
                <div className="category-card-body">
                  <div className="category-icon-title-wrap">
                    <span className="cat-icon-round">
                      <IconComp size={15} strokeWidth={2.2} />
                    </span>
                    <h3 className="category-card-title">{cat.title}</h3>
                  </div>

                  <p className="category-card-desc">
                    Explore handcrafted packages with verified hotels & private transfers.
                  </p>

                  {/* Red Action Button Matching Featured Packages */}
                  <button
                    type="button"
                    className="category-view-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCategoryClick(cat.slug);
                    }}
                  >
                    <span>Explore Packages</span>
                    <ArrowRight size={14} className="btn-arrow" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
