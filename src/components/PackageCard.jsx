"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Star,
  Sparkles,
  Utensils,
  Car,
  Hotel,
  Mountain,
  ArrowRight,
  Calendar,
} from "lucide-react";
import { parseRouteStops, resolveImageUrl } from "@/lib/kashmirData";

export default function PackageCard({ pkg, onOpenEnquiry }) {
  const router = useRouter();
  const [activeFeature, setActiveFeature] = useState(null);

  const ratingVal = parseInt(String(pkg.rating || "5").trim(), 10) || 5;
  const routeStops = parseRouteStops(pkg);
  const imgUrl = resolveImageUrl(pkg.featureImage, "/images/1img.jpg");

  const handleFeatureClick = (featureType) => {
    setActiveFeature((prev) => (prev === featureType ? null : featureType));
  };

  const getFeatureContent = () => {
    if (!activeFeature) return null;
    switch (activeFeature) {
      case "highlights":
        return pkg.highlights || "<p>Shikara Ride, Gondola Ride, Scenic Valleys &amp; Heritage Houseboat Stay.</p>";
      case "meals":
        return pkg.meals || "<p>Daily Breakfast &amp; Dinner included as per itinerary.</p>";
      case "transfer":
        return pkg.transfer || "<p>Private vehicle for all airport transfers &amp; sightseeing.</p>";
      case "hotel":
        return pkg.hotel || "<p>Verified Deluxe Hotels &amp; Dal Lake Houseboats.</p>";
      case "sightseeing":
        return pkg.sightseeing || "<p>Guided sightseeing across Srinagar, Gulmarg, Pahalgam &amp; Sonmarg.</p>";
      default:
        return null;
    }
  };

  return (
    <div style={{ width: "100%" }}>
      <section className={`mt-list-pack ${activeFeature ? "active" : ""}`}>
        <div
          className="mt-list-pack-img"
          style={{ backgroundImage: `url(${imgUrl})` }}
        />

        <div className="mt-list-pack-detail-row">
          <div className="mt-list-pack-info">
            <div className="mt-list-pack-head">
              <h3>{pkg.headline}</h3>
              <span className="mt-list-pack-days">
                <Calendar size={13} className="mt-text-orange" />
                {pkg.days}
              </span>
            </div>

            <div className="mt-pkg-route-pills">
              {routeStops.map((stop, idx) => (
                <span key={idx} className="mt-route-pill">
                  <MapPin size={11} className="mt-route-pin" />
                  <span>{stop}</span>
                </span>
              ))}
            </div>

            <div className="mt-list-pack-rating">
              {[...Array(Math.min(ratingVal, 5))].map((_, idx) => (
                <Star key={idx} size={13} fill="#FF8A00" color="#FF8A00" />
              ))}
            </div>

            <div className="mt-list-pack-features">
              {[
                { key: "highlights", label: "Highlights", icon: Sparkles },
                { key: "meals", label: "Meals", icon: Utensils },
                { key: "transfer", label: "Transfer", icon: Car },
                { key: "hotel", label: "Hotel", icon: Hotel },
                { key: "sightseeing", label: "Sightseeing", icon: Mountain },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  className={`mt-list-feature-chip ${activeFeature === key ? "active" : ""}`}
                  onClick={() => handleFeatureClick(key)}
                >
                  <Icon size={13} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-list-pack-price">
            <span className="mt-list-price-tag">Starting From</span>
            <strong>₹{Number(pkg.bestPrice || 11499).toLocaleString()}/-</strong>
            <small>{pkg.starting || "Per Person"}</small>
            <button
              className="mt-list-btn-primary"
              type="button"
              onClick={() => router.push(`/Holiday_Packages/package?q=${pkg.slug}`)}
            >
              <span>View Details</span>
              <ArrowRight size={14} />
            </button>
            <button
              className="mt-list-btn-outline"
              type="button"
              onClick={() => onOpenEnquiry && onOpenEnquiry(pkg.headline)}
            >
              Enquiry Now
            </button>
          </div>
        </div>
      </section>

      {activeFeature && (
        <div
          className="mt-list-pack-subbox"
          dangerouslySetInnerHTML={{ __html: getFeatureContent() || "" }}
        />
      )}
    </div>
  );
}
