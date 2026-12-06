"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { handleDateContainerClick } from "@/lib/openDatePicker";
import {
  X,
  User,
  Phone,
  Mail,
  Users,
  Calendar,
  MessageSquare,
  Send,
  ArrowRight,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";

export default function EnquiryModal({
  isOpen,
  title,
  onClose,
  defaultDestination = "Kashmir",
}) {
  const [formData, setFormData] = useState({
    fullName: "",
    mobile: "",
    email: "",
    members: "",
    departureDate: "",
    returnDate: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setFeedback(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    const formattedDates = formData.returnDate
      ? `${formData.departureDate} to ${formData.returnDate}`
      : formData.departureDate;

    const payload = {
      fullName: formData.fullName.trim(),
      mobile: formData.mobile.trim(),
      email: formData.email.trim(),
      members: formData.members,
      date: formattedDates,
      returnDate: formData.returnDate,
      message: formData.message.trim(),
      source: "modal",
      distination: defaultDestination || "Kashmir",
      packageName: title || "Customized Holiday Package",
    };

    try {
      const res = await api.createEnquiry(payload);
      if (res.success) {
        try {
          await api.sendEnquiryEmail(payload);
        } catch (emailErr) {
          console.warn("Email dispatch warning:", emailErr);
        }
        setFeedback({
          type: "success",
          text: "Thank you! Your enquiry has been submitted. Our Kashmir travel expert will reach out shortly.",
        });
        setFormData({
          fullName: "",
          mobile: "",
          email: "",
          members: "",
          departureDate: "",
          returnDate: "",
          message: "",
        });
        setTimeout(() => {
          onClose();
        }, 1600);
      } else {
        setFeedback({
          type: "error",
          text: res.message || "Could not submit enquiry. Please verify all required fields.",
        });
      }
    } catch (err) {
      console.error("Submission error:", err);
      setFeedback({
        type: "error",
        text: "Network error while submitting enquiry. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-modal-backdrop" onClick={onClose}>
      <div
        className="mt-enquiry-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mt-enquiry-heading"
      >
        {/* Top Overlapping Slanted Blue Ribbon Header (matching Image 1) */}
        <div className="mt-enquiry-ribbon-wrap">
          <span className="mt-ribbon-wing mt-ribbon-wing-left" aria-hidden="true" />
          <div className="mt-enquiry-ribbon">
            <Calendar size={24} strokeWidth={2.2} />
            <span>Enquiry Form</span>
          </div>
          <span className="mt-ribbon-wing mt-ribbon-wing-right" aria-hidden="true" />
        </div>

        {/* Close Button */}
        <button
          type="button"
          className="mt-enquiry-close-btn"
          onClick={onClose}
          aria-label="Close Enquiry Form"
        >
          <X size={18} strokeWidth={2.5} />
        </button>

        {/* Subheading */}
        <h2 id="mt-enquiry-heading" className="mt-enquiry-title">
          {title && title !== "Quick Enquiry" && title !== "Customized Holiday Package"
            ? title
            : "Get a Customized Holiday Package"}
        </h2>

        {feedback && (
          <div className={`mt-enquiry-feedback ${feedback.type}`}>
            {feedback.type === "success" && <CheckCircle2 size={16} />}
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-enquiry-form-grid">
          {/* Row 1: Name + Mobile */}
          <div className="mt-ef-row-2col">
            <div className="mt-ef-field">
              <div className="mt-ef-icon-tile">
                <User size={22} strokeWidth={1.9} />
              </div>
              <div className="mt-ef-control-col">
                <label htmlFor="ef-name">
                  Name <span className="mt-req">*</span>
                </label>
                <input
                  id="ef-name"
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="mt-ef-field">
              <div className="mt-ef-icon-tile">
                <Phone size={21} strokeWidth={1.9} />
              </div>
              <div className="mt-ef-control-col">
                <label htmlFor="ef-mobile">
                  Mobile Number <span className="mt-req">*</span>
                </label>
                <input
                  id="ef-mobile"
                  type="tel"
                  name="mobile"
                  placeholder="Enter 10 digit mobile number"
                  value={formData.mobile}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          {/* Row 2: Email + No. of Travellers */}
          <div className="mt-ef-row-2col">
            <div className="mt-ef-field">
              <div className="mt-ef-icon-tile">
                <Mail size={21} strokeWidth={1.9} />
              </div>
              <div className="mt-ef-control-col">
                <label htmlFor="ef-email">Email ID</label>
                <input
                  id="ef-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="mt-ef-field">
              <div className="mt-ef-icon-tile">
                <Users size={22} strokeWidth={1.9} />
              </div>
              <div className="mt-ef-control-col">
                <label htmlFor="ef-members">
                  No. of Travellers <span className="mt-req">*</span>
                </label>
                <div className="mt-ef-select-wrap">
                  <select
                    id="ef-members"
                    name="members"
                    value={formData.members}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Travellers</option>
                    <option value="1 Traveller">1 Traveller</option>
                    <option value="2 Travellers (Couple)">2 Travellers (Couple)</option>
                    <option value="3 Travellers">3 Travellers</option>
                    <option value="4 Travellers (Family)">4 Travellers (Family)</option>
                    <option value="5-8 Travellers">5 - 8 Travellers</option>
                    <option value="9+ Travellers (Group)">9+ Travellers (Group)</option>
                  </select>
                  <ChevronDown size={17} className="mt-ef-select-chevron" />
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Travel Dates (Departure -> Return) */}
          <div className="mt-ef-field mt-ef-field-full">
            <div className="mt-ef-icon-tile">
              <Calendar size={22} strokeWidth={1.9} />
            </div>
            <div className="mt-ef-control-col">
              <label>
                Travel Dates <span className="mt-req">*</span>
              </label>
              <div className="mt-ef-dates-row">
                <div className="mt-ef-date-box" onClick={handleDateContainerClick}>
                  <input
                    type={formData.departureDate ? "date" : "text"}
                    onFocus={(e) => (e.currentTarget.type = "date")}
                    onBlur={(e) => {
                      if (!e.currentTarget.value) e.currentTarget.type = "text";
                    }}
                    name="departureDate"
                    placeholder="Departure Date"
                    value={formData.departureDate}
                    onChange={handleChange}
                    required
                  />
                  <Calendar size={17} className="mt-ef-date-icon" />
                </div>

                <ArrowRight size={20} strokeWidth={2.4} className="mt-ef-dates-arrow" />

                <div className="mt-ef-date-box" onClick={handleDateContainerClick}>
                  <input
                    type={formData.returnDate ? "date" : "text"}
                    onFocus={(e) => (e.currentTarget.type = "date")}
                    onBlur={(e) => {
                      if (!e.currentTarget.value) e.currentTarget.type = "text";
                    }}
                    name="returnDate"
                    placeholder="Return Date"
                    value={formData.returnDate}
                    onChange={handleChange}
                  />
                  <Calendar size={17} className="mt-ef-date-icon" />
                </div>
              </div>
            </div>
          </div>

          {/* Row 4: Requirements / Message */}
          <div className="mt-ef-field mt-ef-field-full mt-ef-field-top">
            <div className="mt-ef-icon-tile">
              <MessageSquare size={21} strokeWidth={1.9} />
            </div>
            <div className="mt-ef-control-col">
              <label htmlFor="ef-message">Your Requirements / Message</label>
              <textarea
                id="ef-message"
                name="message"
                rows={3}
                placeholder="Tell us your travel plan (e.g. destination, number of days, hotel type, etc.)"
                value={formData.message}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="mt-ef-submit-row">
            <button
              type="submit"
              className="mt-ef-submit-btn"
              disabled={isSubmitting}
            >
              <Send size={19} strokeWidth={2.3} />
              <span>{isSubmitting ? "Submitting..." : "Submit Enquiry"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
