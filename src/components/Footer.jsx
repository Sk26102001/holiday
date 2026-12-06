"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import {
  Link2,
  Briefcase,
  Phone,
  Share2,
  ArrowRight,
  Mail,
  MapPin,
} from "lucide-react";

const DEFAULT_FOOTER_SETTINGS = {
  brandTagline: "Your Travel Partner for Jammu and Kashmir",
  phone: "+91 96 2228 9696",
  email: "support@maximtrip.in",
  address: "Srinagar, Jammu & Kashmir",
  copyrightText: "Copyright Maximtrip 2026. All Rights Reserved.",
  usefulLinks: [
    { label: "About Us", href: "/Pages/page?q=about-us", actionType: "link" },
    { label: "Kashmir Travel Guide", href: "/allBlogs/blog", actionType: "link" },
    { label: "Terms & Conditions", href: "/Pages/page?q=terms-and-conditions", actionType: "link" },
    { label: "Privacy Policy", href: "/Pages/page?q=privacy-policy", actionType: "link" },
  ],
  travelServices: [
    { label: "Flight Booking", href: "#", actionType: "enquiry", enquiryTitle: "Flight Booking Enquiry" },
    { label: "Holiday Packages", href: "/Holiday_Category/category?q=kashmir-tour-packages", actionType: "link" },
    { label: "Hotel Booking", href: "#", actionType: "enquiry", enquiryTitle: "Hotel Booking Enquiry" },
    { label: "Travel Assistance", href: "#", actionType: "enquiry", enquiryTitle: "24x7 Travel Assistance" },
  ],
  socialLinks: {
    facebook: "https://www.facebook.com",
    instagram: "https://www.instagram.com",
    youtube: "https://www.youtube.com",
    linkedin: "https://www.linkedin.com",
  },
};

export default function Footer({ onOpenEnquiry }) {
  const [settings, setSettings] = useState(DEFAULT_FOOTER_SETTINGS);

  useEffect(() => {
    let active = true;
    api
      .getSettings()
      .then((res) => {
        if (active && res?.success && res.data) {
          setSettings((prev) => ({
            ...prev,
            ...res.data,
            usefulLinks:
              Array.isArray(res.data.usefulLinks) && res.data.usefulLinks.length > 0
                ? res.data.usefulLinks
                : prev.usefulLinks,
            travelServices:
              Array.isArray(res.data.travelServices) && res.data.travelServices.length > 0
                ? res.data.travelServices
                : prev.travelServices,
            socialLinks: {
              ...prev.socialLinks,
              ...(res.data.socialLinks || {}),
            },
          }));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const telHref = `tel:${String(settings.phone || "+919622289696").replace(/[^\d+]/g, "")}`;

  return (
    <footer className="mt-footer">
      {/* Main Footer Grid with Snowy Mountain Horizon Backdrop */}
      <div className="mt-footer-main">
        <svg
          className="mt-footer-mountains-bg"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 120 L0 85 L90 48 L195 82 L310 26 L435 88 L565 44 L695 94 L835 42 L960 92 L1110 38 L1245 86 L1365 52 L1440 82 L1440 120 Z"
            fill="#DCEEFF"
            fillOpacity="0.65"
          />
          <path
            d="M0 120 L0 100 L140 65 L280 104 L415 58 L550 106 L720 62 L880 106 L1045 64 L1200 102 L1340 72 L1440 96 L1440 120 Z"
            fill="#CFE6FD"
            fillOpacity="0.55"
          />
        </svg>

        <div className="mt-container mt-footer-grid">
          {/* Col 1: Maximtrip Brand */}
          <div className="mt-footer-brand-col">
            <Link href="/" className="mt-footer-brand-logo-link" aria-label="Maximtrip Home">
              <img
                src="/images/maximtrip-logo.jpg"
                alt="Maximtrip - Fly More. Explore More."
                className="mt-footer-logo-img"
              />
            </Link>
            <p className="mt-footer-tagline">
              {settings.brandTagline}
            </p>
            <span className="mt-why-orange-wedge" aria-hidden="true" />
          </div>

          {/* Col 2: Useful Links */}
          <div className="mt-footer-col">
            <div className="mt-footer-ribbon-header">
              <Link2 size={16} strokeWidth={2.4} />
              <span>Useful Links</span>
            </div>
            <ul className="mt-footer-links">
              {settings.usefulLinks.map((item, idx) => (
                <li key={idx}>
                  {item.actionType === "enquiry" ? (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenEnquiry && onOpenEnquiry(item.enquiryTitle || `${item.label} Enquiry`)
                      }
                    >
                      <ArrowRight size={13} className="mt-footer-arrow" />
                      <span>{item.label}</span>
                    </button>
                  ) : (
                    <Link href={item.href || "/"}>
                      <ArrowRight size={13} className="mt-footer-arrow" />
                      <span>{item.label}</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Travel Services */}
          <div className="mt-footer-col">
            <div className="mt-footer-ribbon-header">
              <Briefcase size={16} strokeWidth={2.3} />
              <span>Travel Services</span>
            </div>
            <ul className="mt-footer-links">
              {settings.travelServices.map((item, idx) => (
                <li key={idx}>
                  {item.actionType === "enquiry" ? (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenEnquiry && onOpenEnquiry(item.enquiryTitle || `${item.label} Enquiry`)
                      }
                    >
                      <ArrowRight size={13} className="mt-footer-arrow" />
                      <span>{item.label}</span>
                    </button>
                  ) : (
                    <Link href={item.href || "/"}>
                      <ArrowRight size={13} className="mt-footer-arrow" />
                      <span>{item.label}</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Get in Touch */}
          <div className="mt-footer-col">
            <div className="mt-footer-ribbon-header">
              <Phone size={16} strokeWidth={2.3} />
              <span>Get in Touch</span>
            </div>
            <ul className="mt-footer-contact-list">
              <li>
                <Phone size={15} className="mt-footer-contact-icon" />
                <a href={telHref}>{settings.phone}</a>
              </li>
              <li>
                <Mail size={15} className="mt-footer-contact-icon" />
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </li>
              <li>
                <MapPin size={15} className="mt-footer-contact-icon" />
                <span>{settings.address}</span>
              </li>
            </ul>
          </div>

          {/* Col 5: Follow Us */}
          <div className="mt-footer-col">
            <div className="mt-footer-ribbon-header">
              <Share2 size={16} strokeWidth={2.3} />
              <span>Follow Us</span>
            </div>
            <div className="mt-footer-socials">
              <a
                href={settings.socialLinks?.facebook || "https://www.facebook.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-social-tile mt-social-fb"
                aria-label="Facebook"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="#FFFFFF">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </a>
              <a
                href={settings.socialLinks?.instagram || "https://www.instagram.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-social-tile mt-social-ig"
                aria-label="Instagram"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#FFFFFF" strokeWidth="2.1">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="#FFFFFF" stroke="none" />
                </svg>
              </a>
              <a
                href={settings.socialLinks?.youtube || "https://www.youtube.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-social-tile mt-social-yt"
                aria-label="YouTube"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="#FFFFFF">
                  <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2C1.9 8.9 1.9 12 1.9 12s0 3.1.5 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.5-1.7.5-4.8.5-4.8s0-3.1-.5-4.8zM10 15.2V8.8L15.6 12 10 15.2z" />
                </svg>
              </a>
              <a
                href={settings.socialLinks?.linkedin || "https://www.linkedin.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-social-tile mt-social-li"
                aria-label="LinkedIn"
              >
                <svg viewBox="0 0 24 24" width="17" height="17" fill="#FFFFFF">
                  <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.29 8.22C14.43 8.22 13.59 9.24 13.12 9.96V8.5H9.75C9.8 9.48 9.75 19.5 9.75 19.5H13.12V13.36C13.12 13.02 13.15 12.69 13.25 12.45C13.52 11.78 14.13 11.09 15.17 11.09C16.51 11.09 17.06 12.11 17.06 13.61V19.5H20.44V13.02Z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="mt-footer-copyright">
        <div className="mt-container mt-copyright-inner">
          <p>{settings.copyrightText}</p>
          <div className="mt-powered-by">
            <span className="mt-pipe">|</span>
            <span>Powered by</span>
            <Link href="/" className="mt-powered-logo-link" aria-label="Maximtrip">
              <img
                src="/images/maximtrip-logo.jpg"
                alt="Maximtrip"
                className="mt-powered-logo-img"
              />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
