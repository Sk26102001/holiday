"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import Navbar from "@/components/Navbar";
import FaqSection from "@/components/FaqSection";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import EnquiryModal from "@/components/EnquiryModal";
import { BookOpen, Calendar, MapPin, ArrowRight } from "lucide-react";
import { SHOWCASE_BLOGS, resolveImageUrl } from "@/lib/kashmirData";

export default function AllBlogsView() {
  const router = useRouter();
  const [blogs, setBlogs] = useState(SHOWCASE_BLOGS);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  useEffect(() => {
    async function loadBlogs() {
      try {
        const res = await api.getBlogs({ activeOnly: true });
        if (res.success && Array.isArray(res.data)) {
          const active = res.data.filter((b) => b.status !== "Inactive" && b.status !== "Draft");
          if (active.length > 0) {
            setBlogs(active);
          }
        }
      } catch (err) {
        console.error("Failed to load blogs:", err);
      }
    }
    loadBlogs();
  }, []);

  return (
    <>
      <Navbar onOpenEnquiry={() => setIsEnquiryOpen(true)} />

      <main className="mt-subpage-main">
        <div className="mt-container">
          <div className="mt-winged-heading" style={{ marginBottom: "28px" }}>
            <span className="mt-orange-wing mt-orange-wing-left" aria-hidden="true" />
            <div className="mt-winged-title-inner">
              <BookOpen size={26} className="mt-heading-blue-icon" />
              <h1>Travel Blogs</h1>
            </div>
            <span className="mt-orange-wing mt-orange-wing-right" aria-hidden="true" />
          </div>

          <div className="mt-blogs-grid">
            {blogs.map((blog, idx) => (
              <article
                key={blog._id || blog.slug || idx}
                className="mt-blog-split-card"
                onClick={() => router.push(`/Travel_Blogs/travel?q=${blog.slug}`)}
              >
                <div className="mt-blog-img-col">
                  <div className="mt-blog-blue-slant" />
                  <img
                    src={resolveImageUrl(blog.image, "/images/Travelblog/3img.png")}
                    alt={blog.title}
                    className="mt-blog-photo"
                  />
                </div>
                <div className="mt-blog-content-col">
                  <div className="mt-blog-head-row">
                    <span className="mt-blog-icon-square">
                      {idx % 2 === 1 ? (
                        <MapPin size={21} fill="#0066CC" color="#FFFFFF" />
                      ) : (
                        <Calendar size={20} />
                      )}
                    </span>
                    <h3 className="mt-blog-card-title">{blog.title}</h3>
                  </div>
                  <p className="mt-blog-card-excerpt">
                    {blog.shotDescription || blog.metaDescription}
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
