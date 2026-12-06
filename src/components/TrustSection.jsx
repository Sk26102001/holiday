"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import {
  BadgeCheck,
  Car,
  BedDouble,
  Headphones,
  ShieldCheck,
  IndianRupee,
  MapPin,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Calendar,
  ArrowRight,
  ArrowUpRight,
  Ship,
  Mountain,
  Trees,
  TreePine,
  Snowflake,
  Camera,
  Star,
} from "lucide-react";
import {
  SHOWCASE_DESTINATIONS,
  SHOWCASE_BLOGS,
  resolveImageUrl,
} from "@/lib/kashmirData";

const DEST_THEMES = [
  {
    iconType: "boat",
    defaultSubtitle: "The Lake City of Kashmir",
  },
  {
    iconType: "mountain",
    defaultSubtitle: "A Paradise for Snow Lovers",
  },
  {
    iconType: "ski",
    defaultSubtitle: "The Valley of Shepherds",
  },
  {
    iconType: "trees",
    defaultSubtitle: "The Meadow of Gold",
  },
  {
    iconType: "camera",
    defaultSubtitle: "The Meadow of Tranquility",
  },
  {
    iconType: "star",
    defaultSubtitle: "Explore Nature's Beauty",
  },
];

function DestBadgeIcon({ type }) {
  switch (type) {
    case "boat":
      return <Ship size={18} strokeWidth={2} />;
    case "ski":
      return <Snowflake size={18} strokeWidth={2} />;
    case "pine":
      return <TreePine size={18} strokeWidth={2} />;
    case "mountain":
      return <Mountain size={18} strokeWidth={2} />;
    case "trees":
      return <Trees size={18} strokeWidth={2} />;
    case "camera":
      return <Camera size={18} strokeWidth={2} />;
    case "star":
      return <Star size={18} strokeWidth={2} />;
    default:
      return <Mountain size={18} strokeWidth={2} />;
  }
}

export default function TrustSection() {
  const router = useRouter();
  const [dbDestinations, setDbDestinations] = useState([]);
  const [dbBlogs, setDbBlogs] = useState([]);
  const [destOffset, setDestOffset] = useState(0);
  const [blogOffset, setBlogOffset] = useState(0);

  useEffect(() => {
    async function loadData() {
      try {
        const [destRes, blogRes] = await Promise.all([
          api.getDestinations({ activeOnly: true }),
          api.getBlogs({ activeOnly: true }),
        ]);
        if (destRes.success && Array.isArray(destRes.data)) {
          const activeDests = destRes.data.filter((d) => d.status !== "Inactive" && d.status !== "Draft");
          if (activeDests.length > 0) setDbDestinations(activeDests);
        }
        if (blogRes.success && Array.isArray(blogRes.data)) {
          const activeBlogs = blogRes.data.filter((b) => b.status !== "Inactive" && b.status !== "Draft");
          if (activeBlogs.length > 0) setDbBlogs(activeBlogs);
        }
      } catch (err) {
        console.error("Failed to load destinations/blogs:", err);
      }
    }
    loadData();
  }, []);

  const allDestinations = useMemo(() => {
    if (dbDestinations.length >= 5) {
      return dbDestinations.map((d, idx) => ({
        ...d,
        title: d.title || d.metaTitle || SHOWCASE_DESTINATIONS[idx % 5].title,
        subtitle:
          d.shotDescription ||
          DEST_THEMES[idx % DEST_THEMES.length].defaultSubtitle,
        iconType: DEST_THEMES[idx % DEST_THEMES.length].iconType,
      }));
    }
    if (dbDestinations.length > 0) {
      const slugs = new Set(dbDestinations.map((d) => d.slug));
      const merged = [
        ...dbDestinations.map((d, idx) => ({
          ...d,
          title: d.title || d.metaTitle,
          subtitle:
            d.shotDescription ||
            DEST_THEMES[idx % DEST_THEMES.length].defaultSubtitle,
          iconType: DEST_THEMES[idx % DEST_THEMES.length].iconType,
        })),
        ...SHOWCASE_DESTINATIONS.filter((s) => !slugs.has(s.slug)),
      ];
      return merged;
    }
    return SHOWCASE_DESTINATIONS;
  }, [dbDestinations]);

  const visibleDestinations = useMemo(() => {
    const count = Math.min(5, allDestinations.length);
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push(allDestinations[(destOffset + i) % allDestinations.length]);
    }
    return list;
  }, [allDestinations, destOffset]);

  const allBlogs = useMemo(() => {
    if (dbBlogs.length >= 2) {
      return dbBlogs.map((b, idx) => ({
        ...b,
        iconType: idx % 2 === 0 ? "calendar" : "pin",
      }));
    }
    if (dbBlogs.length > 0) {
      const slugs = new Set(dbBlogs.map((b) => b.slug));
      return [
        ...dbBlogs.map((b, idx) => ({
          ...b,
          iconType: idx % 2 === 0 ? "calendar" : "pin",
        })),
        ...SHOWCASE_BLOGS.filter((s) => !slugs.has(s.slug)),
      ];
    }
    return SHOWCASE_BLOGS;
  }, [dbBlogs]);

  const visibleBlogs = useMemo(() => {
    const count = Math.min(2, allBlogs.length);
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push(allBlogs[(blogOffset + i) % allBlogs.length]);
    }
    return list;
  }, [allBlogs, blogOffset]);

  return (
    <section className="mt-trust-dest-blog-section">
      <div className="mt-container mt-why-container">
        {/* 1. WHY BOOK YOUR KASHMIR HOLIDAY WITH US? BANNER (Image 2 Top) */}
        <div className="mt-why-book-strip">
          <div className="mt-why-book-title-col">
            <h3>
              Why Book Your Kashmir
              <br />
              Holiday with Us?
            </h3>
            <span className="mt-why-orange-wedge" aria-hidden="true" />
          </div>

          <div className="mt-why-pillars">
            <div className="mt-why-pillar">
              <span className="mt-why-icon">
                <BadgeCheck size={24} strokeWidth={2} />
              </span>
              <span>
                Handpicked
                <br />
                Packages
              </span>
            </div>

            <div className="mt-why-pillar">
              <span className="mt-why-icon">
                <Car size={24} strokeWidth={2} />
              </span>
              <span>
                Comfortable
                <br />
                Transport
              </span>
            </div>

            <div className="mt-why-pillar">
              <span className="mt-why-icon">
                <BedDouble size={24} strokeWidth={2} />
              </span>
              <span>
                Quality
                <br />
                Stays
              </span>
            </div>

            <div className="mt-why-pillar">
              <span className="mt-why-icon">
                <Headphones size={24} strokeWidth={2} />
              </span>
              <span>
                Dedicated
                <br />
                Support
              </span>
            </div>

            <div className="mt-why-pillar">
              <span className="mt-why-icon">
                <ShieldCheck size={24} strokeWidth={2} />
              </span>
              <span>
                Safe &amp;
                <br />
                Reliable
              </span>
            </div>

            <div className="mt-why-pillar">
              <span className="mt-why-icon mt-rupee-circle-icon">
                <IndianRupee size={16} strokeWidth={2.5} />
              </span>
              <span>
                Best
                <br />
                Price Guarantee
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. TOP DESTINATIONS IN KASHMIR (Full-width Sky Atmospheric Theme) */}
      <div className="mt-dest-themed-band" id="populer-destination">
        {/* Scenic Sky Backdrop: Clouds, Airplane, Mountains, Dal Lake & Corner Leaves */}
        <svg
          className="mt-dest-band-backdrop"
          viewBox="0 0 1440 460"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="destSkyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DCEEFF" />
              <stop offset="48%" stopColor="#F2F8FF" />
              <stop offset="100%" stopColor="#E6F2FE" />
            </linearGradient>
            <linearGradient id="destHillLight" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D4E8FF" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#E5F1FF" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#CFE4FD" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="destMountainGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B8D9FC" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#EBF5FF" stopOpacity="0.1" />
            </linearGradient>
          </defs>

          <rect width="1440" height="460" fill="url(#destSkyGrad)" />

          {/* Soft atmospheric clouds */}
          <g fill="#FFFFFF" opacity="0.72">
            <ellipse cx="145" cy="82" rx="115" ry="34" />
            <ellipse cx="220" cy="70" rx="75" ry="26" />
            <ellipse cx="1180" cy="68" rx="125" ry="32" />
            <ellipse cx="1275" cy="82" rx="85" ry="24" />
          </g>

          {/* Top-left dotted flight arc + sky-blue airplane */}
          <path
            d="M-20 198 C 45 142, 130 92, 232 62"
            fill="none"
            stroke="#7CB2EE"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
          <g transform="translate(262, 42) rotate(-24) scale(1.15)" fill="#78AEEB">
            <path d="M22 10 L10 10 L3 2 L0 2 L4 10 L-4 10 L-7 7 L-10 7 L-8 12 L-10 17 L-7 17 L-4 14 L4 14 L0 22 L3 22 L10 14 L22 14 C24.5 14 26 12.8 26 12 C26 11.2 24.5 10 22 10 Z" />
          </g>

          {/* Top-right snow mountain silhouette + orange location pin trail */}
          <g>
            <path
              d="M1040 165 L1190 76 L1245 104 L1315 28 L1460 158 L1460 195 L1040 195 Z"
              fill="url(#destMountainGrad)"
            />
            <path
              d="M1315 28 L1275 74 L1302 68 L1316 86 L1338 66 L1362 76 Z"
              fill="#FFFFFF"
              opacity="0.78"
            />
            <path
              d="M1395 62 C 1412 88, 1425 98, 1455 105"
              fill="none"
              stroke="#7CB2EE"
              strokeWidth="1.8"
              strokeDasharray="4 4"
            />
            <g transform="translate(1375, 28)">
              <path
                d="M12 0 C6.5 0 2 4.5 2 10 C2 17.5 12 27 12 27 C12 27 22 17.5 22 10 C22 4.5 17.5 0 12 0 Z"
                fill="#FF6B00"
              />
              <circle cx="12" cy="10" r="3.8" fill="#FFFFFF" />
            </g>
          </g>

          {/* Bottom-left soft Dal Lake / palace domes & shikara silhouette */}
          <g fill="#BDD9F9" opacity="0.58" transform="translate(48, 355)">
            <path d="M22 46 L22 30 L42 30 L42 18 L52 10 L62 18 L62 30 L78 30 L78 14 L92 4 L106 14 L106 30 L125 30 L125 20 L138 12 L151 20 L151 30 L175 30 L175 46 Z" />
            <path d="M188 42 Q212 36 238 42 L232 48 L194 48 Z" />
            <rect x="198" y="34" width="24" height="6" rx="1" />
          </g>

          {/* Rolling bottom pastel horizon hills */}
          <path
            d="M0 395 Q260 350 540 390 T1080 388 T1440 375 L1440 460 L0 460 Z"
            fill="url(#destHillLight)"
          />
          <path
            d="M0 418 Q360 378 720 415 T1440 402 L1440 460 L0 460 Z"
            fill="#FFFFFF"
            opacity="0.72"
          />
        </svg>

        <div className="mt-container mt-dest-band-inner">
          <div className="mt-dest-showcase-head">
            <div className="mt-winged-heading mt-dest-heading-row">
              <span className="mt-dest-wing mt-dest-wing-left" aria-hidden="true">
                <span className="mt-dest-wing-dot" />
              </span>
              <h2 className="mt-dest-heading-title">
                Top Destinations in <span className="mt-text-orange">Kashmir</span>
              </h2>
              <span className="mt-dest-wing mt-dest-wing-right" aria-hidden="true">
                <span className="mt-dest-wing-dot" />
              </span>
            </div>
            <p className="mt-dest-section-sub">
              Discover breathtaking valleys, snow-capped peaks, and serene landscapes
            </p>
          </div>

          <div className="mt-carousel-outer">
            <button
              type="button"
              className="mt-carousel-arrow mt-carousel-arrow-left"
              onClick={() =>
                setDestOffset(
                  (prev) => (prev - 1 + allDestinations.length) % allDestinations.length
                )
              }
              aria-label="Previous destinations"
            >
              <ChevronLeft size={19} strokeWidth={2.5} />
            </button>

            <div className="mt-dest-grid">
              {visibleDestinations.map((dest, idx) => (
                <article
                  key={`${dest._id || dest.slug}-${idx}`}
                  className="mt-dest-card"
                  onClick={() =>
                    router.push(`/Popular_Destinations/destination?q=${dest.slug}`)
                  }
                >
                  <img
                    src={resolveImageUrl(dest.image, "/images/populardestination/1img.jpg")}
                    alt={dest.title}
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
                        <span>{dest.title}</span>
                      </h3>
                      <p className="mt-dest-sub">{dest.subtitle}</p>
                    </div>
                    <span className="mt-dest-icon-badge" aria-hidden="true">
                      <DestBadgeIcon type={dest.iconType} />
                    </span>
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              className="mt-carousel-arrow mt-carousel-arrow-right"
              onClick={() =>
                setDestOffset((prev) => (prev + 1) % allDestinations.length)
              }
              aria-label="Next destinations"
            >
              <ChevronRight size={19} strokeWidth={2.5} />
            </button>
          </div>

          <div className="mt-dest-bottom-bar">
            {allDestinations.length > 5 && (
              <div className="mt-carousel-dots" aria-label="Destination slider pages">
                {allDestinations.map((d, dotIdx) => (
                  <button
                    key={d._id || d.slug || dotIdx}
                    type="button"
                    className={`mt-carousel-dot ${destOffset === dotIdx ? "active" : ""}`}
                    onClick={() => setDestOffset(dotIdx)}
                    aria-label={`Show destinations starting from ${d.title}`}
                  />
                ))}
              </div>
            )}

            <Link href="/allDestinations/index" className="mt-brand-btn mt-dest-view-all-btn">
              <span>View All Destinations</span>
              <ArrowRight size={15} strokeWidth={2.5} />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. TRAVEL BLOGS (Image 2 Bottom) */}
      <div className="mt-container mt-blogs-container">
        <div className="mt-section-block" id="travel-blog">
          <div className="mt-winged-heading">
            <span className="mt-orange-wing mt-orange-wing-left" aria-hidden="true" />
            <div className="mt-winged-title-inner">
              <BookOpen size={28} strokeWidth={2.2} className="mt-heading-blue-icon" />
              <h2>Travel Blogs</h2>
            </div>
            <span className="mt-orange-wing mt-orange-wing-right" aria-hidden="true" />
          </div>

          <div className="mt-carousel-outer">
            <button
              type="button"
              className="mt-carousel-arrow mt-carousel-arrow-left"
              onClick={() =>
                setBlogOffset((prev) => (prev - 1 + allBlogs.length) % allBlogs.length)
              }
              aria-label="Previous blogs"
            >
              <ChevronLeft size={20} strokeWidth={2.4} />
            </button>

            <div className="mt-blogs-grid">
              {visibleBlogs.map((blog, idx) => (
                <article
                  key={`${blog._id || blog.slug}-${idx}`}
                  className="mt-blog-split-card"
                  onClick={() =>
                    router.push(`/Travel_Blogs/travel?q=${blog.slug}`)
                  }
                >
                  {/* Left Slanted Image + Bright Blue Diagonal Edge */}
                  <div className="mt-blog-img-col">
                    <div className="mt-blog-blue-slant" />
                    <img
                      src={resolveImageUrl(blog.image, "/images/Travelblog/3img.png")}
                      alt={blog.title}
                      className="mt-blog-photo"
                    />
                  </div>

                  {/* Right Info Content */}
                  <div className="mt-blog-content-col">
                    <div className="mt-blog-head-row">
                      <span className="mt-blog-icon-square">
                        {blog.iconType === "pin" ? (
                          <MapPin size={21} strokeWidth={2.2} fill="#0066CC" color="#FFFFFF" />
                        ) : (
                          <Calendar size={20} strokeWidth={2.2} />
                        )}
                      </span>
                      <h3 className="mt-blog-card-title">{blog.title}</h3>
                    </div>

                    <p className="mt-blog-card-excerpt">
                      {blog.shotDescription ||
                        blog.metaDescription ||
                        "Discover essential travel tips, itineraries, and seasonal highlights for Jammu & Kashmir."}
                    </p>

                    <button
                      type="button"
                      className="mt-blog-read-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/Travel_Blogs/travel?q=${blog.slug}`);
                      }}
                    >
                      <span>Read More</span>
                      <ArrowRight size={15} strokeWidth={2.5} className="mt-text-orange" />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              className="mt-carousel-arrow mt-carousel-arrow-right"
              onClick={() =>
                setBlogOffset((prev) => (prev + 1) % allBlogs.length)
              }
              aria-label="Next blogs"
            >
              <ChevronRight size={20} strokeWidth={2.4} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
