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
import { ChevronRight, BookOpen, ArrowRight } from "lucide-react";
import { SHOWCASE_BLOGS, resolveImageUrl } from "@/lib/kashmirData";

export default function BlogView({ initialSlug }) {
  const searchParams = useSearchParams();
  const slug = initialSlug || searchParams?.get("q") || "best-time-to-visit-jammu-and-kashmir";

  const [blog, setBlog] = useState(null);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  useEffect(() => {
    async function loadBlog() {
      if (!slug) return;
      try {
        const res = await api.getBlogBySlug(slug);
        const data = res.data || res.dataBySlug;
        if (res.success && data) {
          setBlog(data);
          applyClientSeo({
            metaTitle: data.metaTitle || data.title,
            metaDescription: data.metaDescription || data.shotDescription,
            focusKeyword: data.focusKeyword,
            secondaryKeywords: data.metaKeyword,
            canonicalUrl: data.canonicalUrl,
            robots: data.robots,
            schemaMarkup: data.schemaMarkup || "BlogPosting",
            image: data.image,
            fallbackTitle: data.title,
            fallbackDescription: data.shotDescription,
            fallbackPath: `/Travel_Blogs/travel?q=${slug}`,
          });
          return;
        }
      } catch (err) {
        console.error("Failed to load blog:", err);
      }
      const fallback =
        SHOWCASE_BLOGS.find((b) => b.slug === slug) || SHOWCASE_BLOGS[0];
      setBlog(fallback);
    }
    loadBlog();
  }, [slug]);

  const formattedDate = blog?.createdAt
    ? new Date(blog.createdAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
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
            <Link href="/allBlogs/blog">Travel Blogs</Link>
            <ChevronRight size={14} />
            <span>{blog?.title || "Travel Guide"}</span>
          </nav>

          <div className="mt-detail-header">
            <span className="mt-detail-badge">
              <BookOpen size={14} /> Kashmir Travel Guide
            </span>
            <h1>{blog?.title || "Travel Story & Guide"}</h1>
            {formattedDate && <small>Published: {formattedDate}</small>}
          </div>

          <div className="mt-detail-hero-box">
            <img
              src={resolveImageUrl(blog?.image, "/images/Travelblog/3img.png")}
              alt={blog?.title || "Blog Image"}
            />
          </div>

          <article className="mt-detail-article-card">
            <div className="mt-detail-article-head">
              <h2>{blog?.title || "Plan Your Kashmir Trip"}</h2>
              <button
                type="button"
                className="mt-ef-submit-btn mt-btn-compact"
                onClick={() => setIsEnquiryOpen(true)}
              >
                <span>Enquire Now</span>
                <ArrowRight size={15} />
              </button>
            </div>
            <div
              className="mt-detail-prose"
              dangerouslySetInnerHTML={{
                __html:
                  blog?.description ||
                  blog?.shotDescription ||
                  "<p>Explore the beauty and culture of Jammu and Kashmir with Maximtrip.</p>",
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
        title={`Enquiry: ${blog?.title || "Kashmir Travel"}`}
        onClose={() => setIsEnquiryOpen(false)}
      />
    </>
  );
}
