"use client";

import { useState, useEffect } from "react";
import { Plus, Minus } from "lucide-react";
import { KASHMIR_FAQS } from "@/lib/kashmirData";
import { api } from "@/lib/api";

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);
  const [faqs, setFaqs] = useState(KASHMIR_FAQS);

  useEffect(() => {
    let active = true;
    api
      .getFaqs({ activeOnly: "true" })
      .then((res) => {
        if (active && res?.success && Array.isArray(res.data) && res.data.length > 0) {
          setFaqs(res.data);
        }
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, []);

  const toggleItem = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <section className="mt-faq-section" id="faq-section">
      {/* Right-side Dal Lake scenic illustration backdrop */}
      <div
        className="mt-faq-scenery-right"
        style={{ backgroundImage: "url(/images/Travelblog/1img.png)" }}
        aria-hidden="true"
      />

      {/* Bottom snowy mountain silhouettes */}


      <div className="mt-container mt-faq-grid">
        {/* Left Title & FAQ Bubble Badge */}
        <div className="mt-faq-left">
          <div className="mt-faq-bubbles" aria-hidden="true">
            <span className="mt-faq-bubble-blue" />
            <span className="mt-faq-bubble-orange">FAQ</span>
          </div>

          <div className="mt-faq-heading-wrap">
            <h2 className="mt-faq-heading">Frequently Asked Questions</h2>

            <p className="mt-faq-subtext">
              Get quick answers to common questions about traveling to Jammu and Kashmir.
            </p>

            <span className="mt-why-orange-wedge" aria-hidden="true" />
          </div>
        </div>

        {/* Center/Right FAQ Accordion Card Stack */}
        <div className="mt-faq-list">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item._id || idx}
                className={`mt-faq-item ${isOpen ? "open" : ""}`}
              >
                <button
                  type="button"
                  className="mt-faq-question-btn"
                  onClick={() => toggleItem(idx)}
                  aria-expanded={isOpen}
                >
                  <span>{item.question}</span>
                  <span className="mt-faq-toggle-icon">
                    {isOpen ? (
                      <Minus size={18} strokeWidth={2.6} />
                    ) : (
                      <Plus size={18} strokeWidth={2.6} />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <div className="mt-faq-answer">
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
