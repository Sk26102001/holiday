"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import HeroSlider from "@/components/HeroSlider";
import PackageSlider from "@/components/PackageSlider";
import TrustSection from "@/components/TrustSection";
import FaqSection from "@/components/FaqSection";
import Footer from "@/components/Footer";
import EnquiryModal from "@/components/EnquiryModal";

export default function HomePage() {
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquiryTitle, setEnquiryTitle] = useState("Get a Customized Holiday Package");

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
        {/* 1. Hero Banner + Bottom Quick Dock (Image 4) */}
        <HeroSlider onOpenEnquiry={handleOpenEnquiry} />

        {/* 2. Explore Kashmir Holiday Packages 4-Card Carousel (Image 3) */}
        <PackageSlider onOpenEnquiry={handleOpenEnquiry} />

        {/* 3. Why Book With Us + Top Destinations + Travel Blogs (Image 2) */}
        <TrustSection />

        {/* 4. Frequently Asked Questions (Image 6 Top) */}
        <FaqSection />
      </main>

      {/* 5. Footer (Image 6 Bottom) */}
      <Footer onOpenEnquiry={handleOpenEnquiry} />

      {/* 6. Customized Enquiry Form Modal (Image 1) */}
      <EnquiryModal
        isOpen={isEnquiryOpen}
        title={enquiryTitle}
        onClose={handleCloseEnquiry}
      />
    </>
  );
}
