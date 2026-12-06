"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { Upload, X, Loader2, Image as ImageIcon } from "lucide-react";

export default function ImageUpload({ value, onChange, label = "Upload Image" }) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError("");

    try {
      const res = await api.uploadImage(file);
      if (res.success && res.fileUrl) {
        onChange(res.fileUrl);
      } else {
        setError(res.message || "Failed to upload image. You can also paste an image URL directly.");
      }
    } catch (err) {
      console.error("Upload error:", err);
      setError("Network error during upload. You can also paste an image URL directly.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div style={{ marginBottom: "15px" }}>
      <label style={{ display: "block", fontSize: "14px", fontWeight: 600, color: "#374151", marginBottom: "6px" }}>
        {label}
      </label>

      {value ? (
        <div style={{ position: "relative", width: "100%", height: "180px", borderRadius: "8px", overflow: "hidden", border: "1px solid #E5E7EB" }}>
          <img
            src={value}
            alt="Preview"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <button
            type="button"
            onClick={() => onChange("")}
            className="mt-modal-close-x"
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              width: "30px",
              height: "30px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            title="Remove Image"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div
          style={{
            border: "2px dashed #CBD5E1",
            borderRadius: "8px",
            padding: "20px",
            textAlign: "center",
            background: "#F8FAFC",
            cursor: "pointer",
            position: "relative",
          }}
        >
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={isUploading}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              opacity: 0,
              cursor: "pointer",
            }}
          />
          {isUploading ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", color: "#E50914" }}>
              <Loader2 size={28} className="animate-spin" />
              <span style={{ fontSize: "14px", fontWeight: 600 }}>Uploading to Cloudinary...</span>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", color: "#64748B" }}>
              <Upload size={28} color="#E50914" />
              <span style={{ fontSize: "14px", fontWeight: 600, color: "#0F172A" }}>Click or drag image to upload</span>
              <span style={{ fontSize: "12px", color: "#94A3B8" }}>PNG, JPG, JPEG up to 10MB</span>
            </div>
          )}
        </div>
      )}

      {/* Direct URL input fallback */}
      <div style={{ marginTop: "8px" }}>
        <input
          type="text"
          placeholder="Or enter Image URL directly..."
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "100%",
            padding: "8px 12px",
            fontSize: "13px",
            border: "1px solid #E5E7EB",
            borderRadius: "6px",
          }}
        />
      </div>

      {error && <p style={{ color: "#DC2626", fontSize: "12px", marginTop: "4px" }}>{error}</p>}
    </div>
  );
}
