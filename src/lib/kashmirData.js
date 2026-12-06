// Shared Kashmir UI showcase data, route/image helpers, and fallback templates

export function resolveImageUrl(img, fallback = "/images/1img.jpg") {
  if (!img || typeof img !== "string") return fallback;
  const trimmed = img.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("/")) {
    return trimmed;
  }
  return `/${trimmed}`;
}

export function parseRouteStops(pkg) {
  const raw = pkg?.cityRoute || pkg?.location || "";
  if (!raw) return ["Srinagar", "Pahalgam", "Gulmarg", "Sonmarg"];
  const parts = raw
    .split(/[-–—>,•|/]+|\bto\b/i)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
  return parts.length > 0 ? parts.slice(0, 5) : ["Srinagar", "Pahalgam", "Gulmarg", "Sonmarg"];
}

export const HERO_SLIDES = [
  {
    id: "kashmir-main",
    eyebrow: "Explore",
    title: "KASHMIR",
    subtitle: "Holiday Package",
    duration: "4 Nights / 5 Days",
    transport: "Private Cab",
    stay: "Hotel Stay",
    priceLabel: "18,999",
    priceUnit: "Per Person",
    image: "/images/hero/hero-dal-lake.jpg",
    targetHref: "/Holiday_Packages/package?q=kashmir-holiday-package",
  },
  {
    id: "gulmarg-snow",
    eyebrow: "Discover",
    title: "GULMARG",
    subtitle: "Snow & Gondola Escape",
    duration: "3 Nights / 4 Days",
    transport: "Private Cab",
    stay: "Ski Resort",
    priceLabel: "13,499",
    priceUnit: "Per Person",
    image: "/images/hero/hero-gulmarg-gondola.jpg",
    targetHref: "/Holiday_Packages/package?q=gulmarg-snow-paradise",
  },
  {
    id: "honeymoon-dal",
    eyebrow: "Romantic",
    title: "DAL LAKE",
    subtitle: "Honeymoon Special",
    duration: "4 Nights / 5 Days",
    transport: "Shikara & Cab",
    stay: "Houseboat Stay",
    priceLabel: "17,999",
    priceUnit: "Per Couple",
    image: "/images/hero/hero-houseboat-sunset.jpg",
    targetHref: "/Holiday_Packages/package?q=kashmir-honeymoon-packages",
  },
];

export const SHOWCASE_PACKAGES = [
  {
    _id: "showcase-1",
    headline: "Magical Kashmir",
    badgeText: "Best Seller",
    badgeType: "bestseller",
    days: "4 Nights • 5 Days",
    cityRoute: "Srinagar - Pahalgam - Gulmarg - Sonmarg",
    location: "Srinagar, Pahalgam, Gulmarg, Sonmarg",
    bestPrice: 11499,
    maxPrice: 14999,
    priceUnit: "Per Person",
    slug: "magical-kashmir",
    featureImage: "/images/3img.jpg",
    rating: "5",
  },
  {
    _id: "showcase-2",
    headline: "Magical Kashmir Personal",
    badgeText: "Premium",
    badgeType: "premium",
    days: "5 Nights • 6 Days",
    cityRoute: "Srinagar - Pahalgam - Gulmarg - Sonmarg",
    location: "Srinagar, Pahalgam, Gulmarg, Sonmarg",
    bestPrice: 15999,
    maxPrice: 19999,
    priceUnit: "Per Person",
    slug: "magical-kashmir-personal",
    featureImage: "/images/2img.jpg",
    rating: "5",
  },
  {
    _id: "showcase-3",
    headline: "Personal Heavenly Kashmir Amritsar",
    badgeText: "Trending",
    badgeType: "trending",
    days: "8 Nights • 9 Days",
    cityRoute: "Vaishnodevi - Srinagar - Sonmarg - Gulmarg - Pahalgam",
    location: "Vaishnodevi, Srinagar, Sonmarg, Gulmarg, Pahalgam",
    bestPrice: 24499,
    maxPrice: 29999,
    priceUnit: "Per Person",
    slug: "personal-heavenly-kashmir-amritsar",
    featureImage: "/images/1img.jpg",
    rating: "5",
  },
  {
    _id: "showcase-4",
    headline: "Kashmir Honeymoon Packages",
    badgeText: "Honeymoon",
    badgeType: "honeymoon",
    days: "4 Nights • 5 Days",
    cityRoute: "Srinagar - Gulmarg - Pahalgam - Sonmarg",
    location: "Srinagar, Gulmarg, Pahalgam, Sonmarg",
    bestPrice: 17999,
    maxPrice: 22499,
    priceUnit: "Per Couple",
    slug: "kashmir-honeymoon-packages",
    featureImage: "/images/Travelblog/4img.png",
    rating: "5",
  },
  {
    _id: "showcase-5",
    headline: "Kashmir Holiday Package",
    badgeText: "Best Deal",
    badgeType: "trending",
    days: "4 Nights • 5 Days",
    cityRoute: "Srinagar - Sonmarg - Gulmarg - Pahalgam",
    location: "Srinagar, Sonmarg, Gulmarg, Pahalgam",
    bestPrice: 18999,
    maxPrice: 23999,
    priceUnit: "Per Person",
    slug: "kashmir-holiday-package",
    featureImage: "/images/packages/pkg-kashmir-holiday.jpg",
    rating: "5",
  },
  {
    _id: "showcase-6",
    headline: "Gulmarg Snow Paradise",
    badgeText: "Trending",
    badgeType: "trending",
    days: "3 Nights • 4 Days",
    cityRoute: "Srinagar - Gulmarg - Tangmarg",
    location: "Srinagar, Gulmarg",
    bestPrice: 13499,
    maxPrice: 16999,
    priceUnit: "Per Person",
    slug: "gulmarg-snow-paradise",
    featureImage: "/images/packages/pkg-gulmarg-snow.jpg",
    rating: "5",
  },
  {
    _id: "showcase-7",
    headline: "Sonmarg & Pahalgam Explorer",
    badgeText: "Best Seller",
    badgeType: "bestseller",
    days: "5 Nights • 6 Days",
    cityRoute: "Srinagar - Sonmarg - Pahalgam - Betaab Valley",
    location: "Srinagar, Sonmarg, Pahalgam",
    bestPrice: 19999,
    maxPrice: 24999,
    priceUnit: "Per Person",
    slug: "sonmarg-pahalgam-explorer",
    featureImage: "/images/packages/pkg-sonmarg-pahalgam.jpg",
    rating: "5",
  },
  {
    _id: "showcase-8",
    headline: "Royal Houseboat & Valley Tour",
    badgeText: "Premium",
    badgeType: "premium",
    days: "6 Nights • 7 Days",
    cityRoute: "Srinagar - Doodhpathri - Gulmarg - Pahalgam",
    location: "Srinagar, Doodhpathri, Gulmarg, Pahalgam",
    bestPrice: 22999,
    maxPrice: 27999,
    priceUnit: "Per Person",
    slug: "royal-houseboat-valley-tour",
    featureImage: "/images/packages/pkg-royal-houseboat.jpg",
    rating: "5",
  },
];

export const SHOWCASE_DESTINATIONS = [
  {
    _id: "dest-srinagar",
    title: "Srinagar",
    subtitle: "The Lake City of Kashmir",
    slug: "srinagar",
    image: "/images/populardestination/1img.jpg",
    iconType: "boat",
    description:
      "<p>Srinagar, the summer capital of Jammu and Kashmir, is world-famous for tranquil Dal Lake, ornate Kashmiri houseboats, colorful Shikara rides, and the historic Mughal Gardens—Nishat Bagh, Shalimar Bagh, and Chashme Shahi.</p>",
  },
  {
    _id: "dest-gulmarg",
    title: "Gulmarg",
    subtitle: "A Paradise for Snow Lovers",
    slug: "gulmarg",
    image: "/images/populardestination/4img.jpg",
    iconType: "ski",
    description:
      "<p>Gulmarg is India's premier winter wonderland and home to the famous Gulmarg Gondola, one of the highest cable cars in the world. Enjoy skiing, snowboarding, snow sledging, and panoramic Apharwat Peak vistas.</p>",
  },
  {
    _id: "dest-pahalgam",
    title: "Pahalgam",
    subtitle: "The Valley of Shepherds",
    slug: "pahalgam",
    image: "/images/populardestination/2img.jpg",
    iconType: "pine",
    description:
      "<p>Pahalgam sits along the glistening Lidder River surrounded by lush pine forests and towering mountains. Explore Betaab Valley, Aru Valley, Baisaran Mini Switzerland, and scenic riverside walks.</p>",
  },
  {
    _id: "dest-sonmarg",
    title: "Sonmarg",
    subtitle: "The Meadow of Gold",
    slug: "sonmarg",
    image: "/images/populardestination/3img.jpg",
    iconType: "mountain",
    description:
      "<p>Sonmarg literally translates to 'Meadow of Gold' and serves as the gateway to Ladakh via Zoji La. Famous for Thajiwas Glacier pony rides, Sindh River rafting, and alpine camping meadows.</p>",
  },
  {
    _id: "dest-doodhpathri",
    title: "Doodhpathri",
    subtitle: "A Hidden Alpine Gem",
    slug: "doodhpathri",
    image: "/images/populardestination/5img.jpg",
    iconType: "trees",
    description:
      "<p>Doodhpathri ('Valley of Milk') is a serene offbeat alpine meadow carpeted with velvety green pastures, grazing horses, crystal mountain streams, and untouched pine forests just a short drive from Srinagar.</p>",
  },
  {
    _id: "dest-yusmarg",
    title: "Yusmarg",
    subtitle: "The Meadow of Tranquility",
    slug: "yusmarg",
    image: "/images/destinations/yusmarg.jpg",
    iconType: "mountain",
    description:
      "<p>Yusmarg is a peaceful hill retreat dotted with wildflower valleys, Nilnag Lake trails, and panoramic views of the Pir Panjal mountain range.</p>",
  },
];

export const SHOWCASE_BLOGS = [
  {
    _id: "blog-best-time",
    title: "Best Time to Visit Jammu and Kashmir",
    shotDescription:
      "Know the ideal season, weather and travel tips to plan your perfect Jammu and Kashmir trip.",
    slug: "best-time-to-visit-jammu-and-kashmir",
    image: "/images/Travelblog/3img.png",
    iconType: "calendar",
    description:
      "<p>Jammu and Kashmir transforms magnificently across all four seasons. <strong>Spring (March to May)</strong> brings blooming tulip gardens and almond blossoms in Srinagar. <strong>Summer (June to August)</strong> offers pleasant mountain breezes across Pahalgam, Sonmarg, and Doodhpathri. <strong>Autumn (September to November)</strong> paints Chinar trees in royal gold and crimson, while <strong>Winter (December to February)</strong> turns Gulmarg into a snowy ski paradise.</p>",
  },
  {
    _id: "blog-popular-places",
    title: "Popular Places in Jammu and Kashmir",
    shotDescription:
      "Explore the most beautiful and must-visit places in Jammu and Kashmir.",
    slug: "popular-places-in-jammu-and-kashmir",
    image: "/images/4img.jpg",
    iconType: "pin",
    description:
      "<p>From gliding over calm Dal Lake in a traditional Shikara to riding the high-altitude Gulmarg Gondola, Kashmir is packed with iconic landmarks. Don't miss the terraced Mughal Gardens in Srinagar, Betaab and Aru Valleys in Pahalgam, Thajiwas Glacier in Sonmarg, and the untouched alpine meadows of Doodhpathri.</p>",
  },
  {
    _id: "blog-houseboat-guide",
    title: "Dal Lake Houseboat & Shikara Guide",
    shotDescription:
      "Everything to know about luxury heritage houseboats, floating markets, and sunset Shikara rides.",
    slug: "dal-lake-houseboat-guide",
    image: "/images/blogs/blog-houseboat.jpg",
    iconType: "calendar",
    description:
      "<p>Staying aboard a carved cedarwood Kashmiri houseboat on Dal Lake or Nigeen Lake is a once-in-a-lifetime experience. Wake up to misty mountain reflections, savor authentic Kashmiri Kahwa on the deck, and glide past floating flower markets at sunrise.</p>",
  },
  {
    _id: "blog-gulmarg-gondola",
    title: "Gulmarg Gondola & Winter Packing Tips",
    shotDescription:
      "Complete guide to Gondola Phase 1 & Phase 2 tickets, snow sports, and what layers to pack.",
    slug: "gulmarg-gondola-winter-tips",
    image: "/images/Travelblog/2img.png",
    iconType: "pin",
    description:
      "<p>Gulmarg Gondola connects Gulmarg Resort to Kongdoori (Phase 1) and Apharwat Peak (Phase 2) at nearly 13,000 feet. Book your cable car passes early, wear thermal layering and waterproof boots, and enjoy breathtaking Himalayan powder slopes.</p>",
  },
];

export const KASHMIR_FAQS = [
  {
    question: "What is the best time to visit Jammu and Kashmir?",
    answer:
      "The best time to visit is from March to October for pleasant weather and sightseeing, and from December to February for snowfall and winter activities in Gulmarg and Sonmarg.",
  },
  {
    question: "How many days are ideal for a Kashmir trip?",
    answer:
      "A 4 Nights / 5 Days or 5 Nights / 6 Days itinerary is ideal to comfortably cover Srinagar, Gulmarg, Sonmarg, and Pahalgam including a houseboat stay and Shikara ride.",
  },
  {
    question: "What are the must-visit places in Kashmir?",
    answer:
      "Top must-visit places include Srinagar (Dal Lake & Mughal Gardens), Gulmarg (Gondola & Snow Peak), Pahalgam (Betaab Valley & Aru Valley), Sonmarg (Thajiwas Glacier), and Doodhpathri.",
  },
  {
    question: "Is it safe to travel to Jammu and Kashmir?",
    answer:
      "Yes, major tourist circuits across Srinagar, Gulmarg, Pahalgam, Sonmarg, and Doodhpathri welcome thousands of families, couples, and solo travelers year-round with warm Kashmiri hospitality.",
  },
  {
    question: "Do you offer customized holiday packages?",
    answer:
      "Yes! All Maximtrip packages are 100% customizable for couples, families, and groups — you can tailor hotel category, houseboat nights, travel dates, and sightseeing stops.",
  },
  {
    question: "What is included in the Kashmir holiday package?",
    answer:
      "Packages typically include verified hotel & houseboat accommodation, daily breakfast and dinner, private cab for airport transfers and sightseeing, toll, parking, driver allowance, and applicable hotel taxes.",
  },
];

export const DEFAULT_PACKAGE_DETAIL = {
  headline: "Kashmir Holiday Package",
  slug: "kashmir-holiday-package",
  days: "4 Nights / 5 Days",
  cityRoute: "Srinagar - Sonmarg - Gulmarg - Pahalgam",
  location: "Srinagar, Sonmarg, Gulmarg, Pahalgam",
  bestPrice: 18999,
  maxPrice: 23999,
  starting: "Per Person",
  groupSize: "2 to 12 People",
  transportLabel: "Private Vehicle",
  badgeText: "Best Deal",
  featureImage: "/images/packages/pkg-kashmir-holiday.jpg",
  galleryImages: [
    "/images/hero/hero-dal-lake.jpg",
    "/images/packages/pkg-kashmir-holiday.jpg",
    "/images/hero/hero-gulmarg-gondola.jpg",
    "/images/packages/pkg-sonmarg-pahalgam.jpg",
    "/images/packages/pkg-royal-houseboat.jpg",
    "/images/hero/hero-houseboat-sunset.jpg",
    "/images/packages/pkg-gulmarg-snow.jpg",
    "/images/blogs/blog-houseboat.jpg",
    "/images/destinations/yusmarg.jpg",
    "/images/populardestination/1img.jpg",
    "/images/populardestination/3img.jpg",
    "/images/populardestination/2img.jpg",
    "/images/populardestination/5img.jpg",
    "/images/3img.jpg",
  ],
  overview:
    "Explore the breathtaking beauty of Kashmir with our carefully designed 4 Nights / 5 Days holiday package. Experience the charm of Srinagar, the snow-clad landscapes of Sonmarg and Gulmarg, and the serene valleys of Pahalgam with comfortable stays and private transportation.",
  highlightsList: [
    { label: "Shikara Ride", icon: "boat" },
    { label: "Gondola Ride", icon: "gondola" },
    { label: "Scenic Valleys", icon: "mountain" },
    { label: "Houseboat Stay", icon: "houseboat" },
  ],
  itinerary: [
    {
      day: 1,
      title: "Srinagar – Local Sightseeing",
      image: "/images/4img.jpg",
      description:
        "Arrival at Srinagar Airport, meet & greet by our representative and transfer to hotel / houseboat and check-in. Later visit Mughal Gardens (Nishat Bagh, Shalimar Bagh, Chashme Shahi) and enjoy a Shikara ride on Dal Lake (at your own cost). Overnight stay in Srinagar.",
    },
    {
      day: 2,
      title: "Srinagar – Sonmarg – Srinagar",
      image: "/images/populardestination/3img.jpg",
      description:
        "After breakfast, proceed to Sonmarg (Meadow of Gold). Enjoy the scenic beauty and Thajiwas Glacier (by pony). Return to Srinagar. Overnight stay.",
    },
    {
      day: 3,
      title: "Srinagar – Gulmarg – Srinagar",
      image: "/images/populardestination/4img.jpg",
      description:
        "After breakfast, drive to Gulmarg. Enjoy the famous Gondola ride (cable car) and snow activities (seasonal). Return to Srinagar. Overnight stay.",
    },
    {
      day: 4,
      title: "Srinagar – Pahalgam – Srinagar",
      image: "/images/populardestination/2img.jpg",
      description:
        "After breakfast, proceed to Pahalgam, the 'Valley of Shepherds'. Visit Betaab Valley, Aru Valley and Lidder River. Return to Srinagar. Overnight stay.",
    },
    {
      day: 5,
      title: "Departure from Srinagar",
      image: "/images/populardestination/1img.jpg",
      description:
        "After breakfast, check-out from hotel / houseboat and transfer to Srinagar Airport for your onward journey with beautiful memories of Kashmir.",
    },
  ],
  inclusions: [
    "Accommodation as per itinerary (Hotel / Houseboat)",
    "Daily Breakfast & Dinner",
    "Private Vehicle (Non AC) for all transfers & sightseeing",
    "Toll, Parking & Driver Allowance",
    "All applicable hotel taxes (GST as applicable)",
  ],
  exclusions: [
    "Airfare / Train Fare",
    "Gondola Ride / Pony / Adventure Activities",
    "Entry Fees at Monuments & Gardens",
    "Personal Expenses (Laundry, Tips, Beverages, etc.)",
    "Any item not mentioned in Inclusions",
  ],
  termsColumns: [
    {
      title: "Booking & Payment",
      icon: "payment",
      items: [
        "25% advance payment is required at the time of booking.",
        "Balance payment must be made at least 7 days before departure.",
      ],
    },
    {
      title: "Cancellation Policy",
      icon: "cancel",
      items: [
        "More than 15 days: 10% cancellation charge.",
        "7 – 15 days: 25% cancellation charge.",
        "3 – 7 days: 50% cancellation charge.",
        "Less than 3 days / No Show: 100% charge.",
      ],
    },
    {
      title: "Important Notes",
      icon: "notes",
      items: [
        "Itinerary is subject to change due to weather, road or local conditions.",
        "Check-in / Check-out time as per hotel policy.",
        "Gondola, Shikara and other activities are subject to availability.",
      ],
    },
    {
      title: "Other Terms",
      icon: "other",
      items: [
        "Above price is per person on twin sharing.",
        "Rates may vary during peak season, festive dates and long weekends.",
        "Valid for Indian nationals only.",
      ],
    },
  ],
};
