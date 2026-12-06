"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function BlogSlider() {
  const router = useRouter();
  const [blogs, setBlogs] = useState([]);
  const containerRef = useRef(null);

  useEffect(() => {
    async function loadBlogs() {
      try {
        const res = await api.getBlogs();
        if (res.success && Array.isArray(res.data)) {
          setBlogs(res.data);
        }
      } catch (err) {
        console.error("Failed to load blogs:", err);
      }
    }
    loadBlogs();
  }, []);

  const scroll = (direction) => {
    if (!containerRef.current) return;
    const cardWidth = 344;
    containerRef.current.scrollBy({
      left: direction === "right" ? cardWidth : -cardWidth,
      behavior: "smooth",
    });
  };

  const handleBlogClick = (slug) => {
    router.push(`/Travel_Blogs/travel?q=${slug}`);
  };

  return (
    <section>
      <div id="travel-blog" className="travel-blog-class">
        <h1>
          <span className="red-text">Travel </span>Stories & Guides
          <span id="allBlogsSpan">
            <Link href="/allBlogs/blog" id="allBlogss">
              View all blogs
            </Link>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </span>
        </h1>
        <div className="underline"></div>

        <div id="blog-slider" ref={containerRef}>
          {blogs.map((blog) => (
            <div
              key={blog._id || blog.slug}
              className="blog-card"
              onClick={() => handleBlogClick(blog.slug)}
            >
              <div className="travel-card">
                <img src={blog.image || "/images/1img.jpg"} alt={blog.title} />
                <div className="blackgrd"></div>
                <h3>{blog.title}</h3>
              </div>
            </div>
          ))}
        </div>

        <button
          className="package-btn"
          id="right-travel"
          onClick={() => scroll("right")}
          aria-label="Next Blogs"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
        <button
          className="package-btn"
          id="left-travel"
          onClick={() => scroll("left")}
          aria-label="Previous Blogs"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
      </div>
    </section>
  );
}
