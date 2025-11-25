"use client";

import { useState, useMemo, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AdminSectionContext } from "@/context/AdminSectionContext";
import "@/styles/admin.css";

const sidebarSections = [
  { id: "stats", label: "Statistics" },
  { id: "create-user", label: "Create User" },
  { id: "user-management", label: "User Management" },
  { id: "appointment-management", label: "Appointment Management" },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [activeSection, setActiveSection] = useState(
    pathname === "/admin/account" ? "stats" : "all"
  );

  useEffect(() => {
    if (pathname === "/admin/account") {
      setActiveSection((prev) =>
        sidebarSections.some((section) => section.id === prev) ? prev : "stats"
      );
    } else {
      setActiveSection("all");
    }
  }, [pathname]);

  const contextValue = useMemo(
    () => ({ activeSection, setActiveSection }),
    [activeSection]
  );

  const handleSelect = (sectionId) => {
    setActiveSection(sectionId);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
    } catch (error) {}
    router.push("/");
  };

  return (
    <AdminSectionContext.Provider value={contextValue}>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div>
            <div className="admin-brand">Admin Dashboard</div>
            <p style={{ color: "#475569", fontSize: "13px", marginBottom: "16px" }}>
              Choose a tool to manage
            </p>
          </div>

          <div className="admin-nav">
            {sidebarSections.map((section) => (
              <button
                key={section.id}
                type="button"
                className={`nav-button${activeSection === section.id ? " active" : ""}`}
                onClick={() => handleSelect(section.id)}
              >
                {section.label}
              </button>
            ))}
          </div>

        <button type="button" className="nav-button sidebar-logout" onClick={handleLogout}>
          Logout
        </button>
        </aside>

        <main className="admin-content">{children}</main>
      </div>
    </AdminSectionContext.Provider>
  );
}
