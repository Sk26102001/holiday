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
import { ChevronRight, MapPin, ArrowRight } from "lucide-react";
import { SHOWCASE_DESTINATIONS, resolveImageUrl } from "@/lib/kashmirData";

export default function DestinationView({ initialSlug }) {
  const searchParams = useSearchParams();
  const slug = initialSlug || searchParams?.get("q") || "srinagar";

  const [destination, setDestination] = useState(null);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  useEffect(() => {
    async function loadDestination() {
      if (!slug) return;
      try {
        const res = await api.getDestinationBySlug(slug);
        const data = res.data || res.dataBySlug;
        if (res.success && data) {
          setDestination(data);
          applyClientSeo({
            metaTitle: data.metaTitle || data.title,
            metaDescription: data.metaDescription || data.shotDescription,
            focusKeyword: data.focusKeyword,
            secondaryKeywords: data.metaKeyword,
            canonicalUrl: data.canonicalUrl,
            robots: data.robots,
            schemaMarkup: data.schemaMarkup || "TouristDestination",
            image: data.image,
            fallbackTitle: data.title,
            fallbackDescription: data.shotDescription,
            fallbackPath: `/Popular_Destinations/destination?q=${slug}`,
          });
          return;
        }
      } catch (err) {
        console.error("Failed to load destination:", err);
      }
      const fallback =
        SHOWCASE_DESTINATIONS.find((d) => d.slug === slug) ||
        SHOWCASE_DESTINATIONS[0];
      setDestination(fallback);
    }
    loadDestination();
  }, [slug]);

  const formattedDate = destination?.createdAt
    ? new Date(destination.createdAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
    : "";

  return (
    <>
      <Navbar onOpenEnquiry={() => setIsEnquiryOpen(true)} />

      <main className="mt-subpage-main">
        <div className="mt-container mt-detail-wrap">
          <nav className="mt-breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={14} />
            <Link href="/allDestinations/index">Top Destinations</Link>
            <ChevronRight size={14} />
            <span>{destination?.title || "Destination"}</span>
          </nav>

          <div className="mt-detail-header">
            <span className="mt-detail-badge">
              <MapPin size={14} /> Kashmir Destination Guide
            </span>
            <h1>{destination?.title || "Destination"}</h1>
            {destination?.subtitle && <p className="mt-detail-sub">{destination.subtitle}</p>}
            {formattedDate && <small>Updated on {formattedDate}</small>}
          </div>

          <div className="mt-detail-hero-box">
            <img
              src={resolveImageUrl(destination?.image, "/images/populardestination/1img.jpg")}
              alt={destination?.title || "Destination"}
            />
          </div>

          <article className="mt-detail-article-card">
            <div className="mt-detail-article-head">
              <h2>{destination?.metaTitle || `Explore ${destination?.title || "Kashmir"}`}</h2>
              <button
                type="button"
                className="mt-ef-submit-btn mt-btn-compact"
                onClick={() => setIsEnquiryOpen(true)}
              >
                <span>Plan {destination?.title || "Trip"}</span>
                <ArrowRight size={15} />
              </button>
            </div>
            <div
              className="mt-detail-prose"
              dangerouslySetInnerHTML={{
                __html:
                  destination?.description ||
                  destination?.metaDescription ||
                  "<p>Explore scenic valleys, houseboat stays, and unforgettable sightseeing experiences with Maximtrip.</p>",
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
        title={`Enquiry for ${destination?.title || "Kashmir"}`}
        defaultDestination={destination?.title || "Kashmir"}
        onClose={() => setIsEnquiryOpen(false)}
      />
    </>
  );
}
