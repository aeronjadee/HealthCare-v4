"use client";

import { createContext, useContext } from "react";

export const AdminSectionContext = createContext({
  activeSection: "all",
  setActiveSection: () => {},
});

export const useAdminSection = () => useContext(AdminSectionContext);

