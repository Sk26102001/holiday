"use client";

import { useState, useEffect } from "react";
import { auth } from "@/lib/auth";
import { User, Shield } from "lucide-react";

export default function AdminHeader({ title = "Dashboard", subtitle, actions }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    setUser(auth.getUser());
  }, []);

  return (
    <header
      style={{
        minHeight: "68px",
        backgroundColor: "#FFFFFF",
        borderBottom: "1px solid #E2E8F0",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "12px 28px",
        position: "sticky",
        top: 0,
        zIndex: 40,
        boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
      }}
    >
      <div>
        <h1 style={{ fontSize: "20px", fontWeight: 800, color: "#0F172A", margin: 0 }}>{title}</h1>
        {subtitle && (
          <p style={{ margin: "2px 0 0 0", fontSize: "12.5px", color: "#64748B" }}>{subtitle}</p>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {actions && <div>{actions}</div>}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            background: "#F8FAFC",
            border: "1px solid #E2E8F0",
            padding: "6px 14px",
            borderRadius: "30px",
          }}
        >
          <div
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "50%",
              background: "#E50914",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 6px rgba(229, 9, 20, 0.3)",
            }}
          >
            <Shield size={14} />
          </div>
          <div>
            <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "#0F172A" }}>
              {user?.name || "Admin"}
            </p>
            <p style={{ margin: 0, fontSize: "11px", color: "#64748B" }}>
              {user?.email || "admin@maximtrip.com"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
