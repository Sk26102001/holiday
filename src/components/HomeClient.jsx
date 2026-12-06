"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { applyClientSeo } from "@/lib/seo";
import Navbar from "@/components/Navbar";
import HeroSlider from "@/components/HeroSlider";
import PackageSlider from "@/components/PackageSlider";
import TrustSection from "@/components/TrustSection";
import FaqSection from "@/components/FaqSection";
import Footer from "@/components/Footer";
import EnquiryModal from "@/components/EnquiryModal";

export default function HomeClient() {
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquiryTitle, setEnquiryTitle] = useState("Get a Customized Holiday Package");

  useEffect(() => {
    let active = true;
    api
      .getSettings()
      .then((res) => {
        if (!active) return;
        const s = res?.success ? res.data?.seo || {} : {};
        applyClientSeo({
          metaTitle: s.metaTitle,
          metaDescription: s.metaDescription,
          focusKeyword: s.focusKeyword,
          secondaryKeywords: s.metaKeywords,
          canonicalUrl: s.canonicalUrl,
          robots: s.robots,
          schemaMarkup: s.schemaMarkup || "TravelAgency",
          image: s.ogImage || "/images/hero/hero-dal-lake.jpg",
          fallbackTitle: "Maximtrip - Kashmir Holiday Packages & Customized Travel Plans",
          fallbackDescription:
            "Explore handcrafted Kashmir holiday packages, Dal Lake houseboats, Gulmarg Gondola tours, Pahalgam & Sonmarg trips with Maximtrip.",
          fallbackPath: "/",
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleOpenEnquiry = (title = "Get a Customized Holiday Package") => {
    setEnquiryTitle(title);
    setIsEnquiryOpen(true);
  };

  const handleCloseEnquiry = () => {
    setIsEnquiryOpen(false);
  };

  return (
    <>
      <Navbar onOpenEnquiry={handleOpenEnquiry} />

      <main>
        {/* 1. Hero Banner + Bottom Quick Dock */}
        <HeroSlider onOpenEnquiry={handleOpenEnquiry} />

        {/* 2. Explore Kashmir Holiday Packages 4-Card Carousel */}
        <PackageSlider onOpenEnquiry={handleOpenEnquiry} />

        {/* 3. Why Book With Us + Top Destinations + Travel Blogs */}
        <TrustSection />

        {/* 4. Frequently Asked Questions */}
        <FaqSection />
      </main>

      {/* 5. Footer */}
      <Footer onOpenEnquiry={handleOpenEnquiry} />

      {/* 6. Customized Enquiry Form Modal */}
      <EnquiryModal
        isOpen={isEnquiryOpen}
        title={enquiryTitle}
        onClose={handleCloseEnquiry}
      />
    </>
  );
}
