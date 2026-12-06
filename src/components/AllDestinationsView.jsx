"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import Navbar from "@/components/Navbar";
import FaqSection from "@/components/FaqSection";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import EnquiryModal from "@/components/EnquiryModal";
import { MapPin, ArrowUpRight } from "lucide-react";
import { SHOWCASE_DESTINATIONS, resolveImageUrl } from "@/lib/kashmirData";

export default function AllDestinationsView() {
  const router = useRouter();
  const [destinations, setDestinations] = useState(SHOWCASE_DESTINATIONS);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  useEffect(() => {
    async function loadDestinations() {
      try {
        const res = await api.getDestinations({ activeOnly: true });
        if (res.success && Array.isArray(res.data)) {
          const active = res.data.filter((d) => d.status !== "Inactive" && d.status !== "Draft");
          if (active.length > 0) {
            setDestinations(
              active.map((d, idx) => ({
                ...d,
                subtitle:
                  d.shotDescription ||
                  SHOWCASE_DESTINATIONS[idx % SHOWCASE_DESTINATIONS.length].subtitle,
              }))
            );
          }
        }
      } catch (err) {
        console.error("Failed to load destinations:", err);
      }
    }
    loadDestinations();
  }, []);

  return (
    <>
      <Navbar onOpenEnquiry={() => setIsEnquiryOpen(true)} />

      <main className="mt-subpage-main">
        <div className="mt-container">
          <div className="mt-winged-heading" style={{ marginBottom: "28px" }}>
            <span className="mt-orange-wing mt-orange-wing-left" aria-hidden="true" />
            <div className="mt-winged-title-inner">
              <MapPin size={26} className="mt-heading-blue-icon" />
              <h1>Top Destinations in Kashmir</h1>
            </div>
            <span className="mt-orange-wing mt-orange-wing-right" aria-hidden="true" />
          </div>

          <div className="mt-dest-all-grid">
            {destinations.map((dest, idx) => (
              <article
                key={dest._id || dest.slug || idx}
                className="mt-dest-card"
                onClick={() =>
                  router.push(`/Popular_Destinations/destination?q=${dest.slug}`)
                }
              >
                <img
                  src={resolveImageUrl(dest.image, "/images/populardestination/1img.jpg")}
                  alt={dest.title || dest.metaTitle}
                  className="mt-dest-bg-img"
                />
                <div className="mt-dest-color-overlay" />
                <div className="mt-dest-top-row" aria-hidden="true">
                  <span className="mt-dest-arrow-circle">
                    <ArrowUpRight size={15} strokeWidth={2.4} />
                  </span>
                </div>
                <div className="mt-dest-card-footer">
                  <div className="mt-dest-text-group">
                    <h3 className="mt-dest-name">
                      <MapPin size={15} className="mt-dest-pin-icon" />
                      <span>{dest.title || dest.metaTitle}</span>
                    </h3>
                    <p className="mt-dest-sub">
                      {dest.subtitle || dest.metaDescription || "Explore Kashmir"}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <FaqSection />
      </main>

      <WhatsAppButton />
      <Footer onOpenEnquiry={() => setIsEnquiryOpen(true)} />

      <EnquiryModal
        isOpen={isEnquiryOpen}
        title="Get a Customized Holiday Package"
        onClose={() => setIsEnquiryOpen(false)}
      />
    </>
  );
}
