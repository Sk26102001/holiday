"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function DestinationSlider() {
  const router = useRouter();
  const [destinations, setDestinations] = useState([]);

  useEffect(() => {
    async function loadDestinations() {
      try {
        const res = await api.getDestinations();
        if (res.success && Array.isArray(res.data)) {
          setDestinations(res.data);
        }
      } catch (err) {
        console.error("Failed to load destinations:", err);
      }
    }
    loadDestinations();
  }, []);

  const handleDestinationClick = (slug) => {
    router.push(`/Popular_Destinations/destination?q=${slug}`);
  };

  return (
    <section className="top-routes-section" id="populer-destination">
      <div className="section-container">
        {/* Header */}
        <div className="reference-section-header">
          <div className="header-left">
            <span className="header-icon">🏔️</span>
            <h2 className="header-title">Popular Holiday Destinations</h2>
          </div>
          <Link href="/allDestinations/index" className="header-view-all">
            <span>View All Destinations</span>
            <span className="view-all-arrow">➔</span>
          </Link>
        </div>

        {/* 6-Column Photo Card Grid for Real Destinations */}
        <div className="top-routes-grid">
          {destinations.slice(0, 6).map((dest, idx) => {
            const destName = dest.title || dest.metaTitle || "Destination";
            const samplePrices = [8999, 12999, 14999, 10499, 18999, 11999];
            const price = samplePrices[idx % samplePrices.length];

            return (
              <div
                key={dest._id || dest.slug || idx}
                className="route-card"
                onClick={() => handleDestinationClick(dest.slug)}
              >
                <div
                  className="route-thumb"
                  style={{
                    backgroundImage: `url(${dest.image || "/images/1img.jpg"})`,
                  }}
                />
                <div className="route-info">
                  <span className="route-from-to">EXPLORE</span>
                  <h4 className="route-name">{destName}</h4>
                  <div className="route-price-line">
                    <span>Starting</span>
                    <strong>₹{price.toLocaleString()}</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
