"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { auth } from "@/lib/auth";
import AdminTopNav from "@/components/admin/AdminTopNav";
import "./admin.css";

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) {
      setIsChecking(false);
      return;
    }

    if (!auth.isAuthenticated()) {
      router.push("/admin/login");
    } else {
      setIsAuthenticated(true);
      setIsChecking(false);
    }
  }, [pathname, isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (isChecking) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#F3F4F6",
          color: "#4B5563",
          fontSize: "16px",
          fontWeight: 500,
        }}
      >
        Verifying admin session...
      </div>
    );
  }

  return (
    <div className="adm-shell">
      <AdminTopNav />
      <main className="adm-container">{children}</main>
    </div>
  );
}
