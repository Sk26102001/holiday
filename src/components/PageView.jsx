"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { applyClientSeo } from "@/lib/seo";
import Navbar from "@/components/Navbar";
import FaqSection from "@/components/FaqSection";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import EnquiryModal from "@/components/EnquiryModal";
import { ChevronRight, FileText } from "lucide-react";

const FALLBACK_PAGES = {
  "about-us": {
    title: "About Maximtrip",
    description:
      "<p>Maximtrip is your trusted travel partner for Jammu and Kashmir. We specialize in handcrafted Kashmir holiday packages, heritage Dal Lake houseboat stays, private chauffeur-driven cabs, Gulmarg ski trips, and 24x7 local travel assistance.</p>",
  },
  "terms-and-conditions": {
    title: "Terms & Conditions",
    description:
      "<p><strong>Booking &amp; Payment:</strong> 25% advance payment is required at the time of booking. Balance payment must be cleared at least 7 days before departure.</p><p><strong>Cancellation Policy:</strong> More than 15 days: 10% charge. 7–15 days: 25% charge. 3–7 days: 50% charge. Less than 3 days / No Show: 100% charge.</p>",
  },
  "privacy-policy": {
    title: "Privacy Policy",
    description:
      "<p>Maximtrip respects your privacy and protects your contact details, travel dates, and booking preferences. Information shared through enquiry forms is used solely to curate and coordinate your holiday experience.</p>",
  },
};

export default function PageView({ initialSlug }) {
  const searchParams = useSearchParams();
  const slug = initialSlug || searchParams?.get("q") || "about-us";

  const [pageData, setPageData] = useState(null);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  useEffect(() => {
    async function loadPage() {
      if (!slug) return;
      try {
        const res = await api.getPageBySlug(slug);
        const data = res.data || res.dataBySlug;
        if (res.success && data) {
          setPageData(data);
          applyClientSeo({
            metaTitle: data.metaTitle || data.title,
            metaDescription: data.metaDescription || data.shotDescription,
            focusKeyword: data.focusKeyword,
            secondaryKeywords: data.metaKeyword,
            canonicalUrl: data.canonicalUrl,
            robots: data.robots,
            schemaMarkup: data.schemaMarkup || "WebPage",
            image: data.image,
            fallbackTitle: data.title,
            fallbackDescription: data.shotDescription,
            fallbackPath: `/Pages/page?q=${slug}`,
          });
          return;
        }
      } catch (err) {
        console.error("Failed to load page:", err);
      }
      setPageData(
        FALLBACK_PAGES[slug] || {
          title: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          description: "<p>Information and details for this page.</p>",
        }
      );
    }
    loadPage();
  }, [slug]);

  return (
    <>
      <Navbar onOpenEnquiry={() => setIsEnquiryOpen(true)} />

      <main className="mt-subpage-main">
        <div className="mt-container mt-detail-wrap">
          <nav className="mt-breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={14} />
            <span>{pageData?.title || "Page"}</span>
          </nav>

          <div className="mt-detail-header">
            <span className="mt-detail-badge">
              <FileText size={14} /> Maximtrip Info
            </span>
            <h1>{pageData?.title || "Maximtrip"}</h1>
          </div>

          {pageData?.image && (
            <div className="mt-detail-hero-box">
              <img src={pageData.image} alt={pageData.title} />
            </div>
          )}

          <article className="mt-detail-article-card">
            <div
              className="mt-detail-prose"
              dangerouslySetInnerHTML={{
                __html:
                  pageData?.description ||
                  "<p>Information and details for this page.</p>",
              }}
            />
          </article>
        </div>

        <FaqSection />
      </main>

      <WhatsAppButton />
      <Footer onOpenEnquiry={() => setIsEnquiryOpen(true)} />

      <EnquiryModal
        isOpen={isEnquiryOpen}
        title={`Enquiry: ${pageData?.title || "Custom Tour"}`}
        onClose={() => setIsEnquiryOpen(false)}
      />
    </>
  );
}
