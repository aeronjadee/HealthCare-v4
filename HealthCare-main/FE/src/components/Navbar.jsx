"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

export default function Navbar() {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleBookAppointment = () => {
    const token = localStorage.getItem("token");
    
    if (!token) {
      router.push("/auth/login");
      return;
    }

    try {
      const decoded = jwtDecode(token);
      
      // Check if token is expired
      if (decoded.exp * 1000 < Date.now()) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        router.push("/auth/login");
        return;
      }

      // Check if user is a patient
      if (decoded.role === "patient") {
        router.push("/patient/appointments/book");
      } else {
        // If not a patient, redirect to login
        router.push("/auth/login");
      }
    } catch (error) {
      // If token is invalid, remove it and redirect to login
      console.error("Token decode error:", error);
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      router.push("/auth/login");
    }
  };

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setIsMenuOpen(false);
  };

  return (
    <nav className={`navbar ${isScrolled ? "scrolled" : ""}`}>
      <div className="navbar-container">
        <div className="navbar-logo" onClick={() => router.push("/")}>
          <span className="logo-text">HealthCare Pro</span>
        </div>

        {/* Desktop Menu */}
        <ul className="navbar-menu">
          <li>
            <button onClick={() => scrollToSection("home")} className="nav-link">
              Home
            </button>
          </li>
          <li>
            <button onClick={() => scrollToSection("about")} className="nav-link">
              About
            </button>
          </li>
          <li>
            <button onClick={() => scrollToSection("services")} className="nav-link">
              Services
            </button>
          </li>
          <li>
            <button onClick={handleBookAppointment} className="nav-button">
              Book Appointment
            </button>
          </li>
        </ul>

        {/* Mobile Menu Button */}
        <button
          className="mobile-menu-button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          <span className={isMenuOpen ? "open" : ""}></span>
          <span className={isMenuOpen ? "open" : ""}></span>
          <span className={isMenuOpen ? "open" : ""}></span>
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${isMenuOpen ? "active" : ""}`}>
        <button onClick={() => scrollToSection("home")} className="mobile-nav-link">
          Home
        </button>
        <button onClick={() => scrollToSection("about")} className="mobile-nav-link">
          About
        </button>
        <button onClick={() => scrollToSection("services")} className="mobile-nav-link">
          Services
        </button>
        <button onClick={handleBookAppointment} className="mobile-nav-button">
          Book Appointment
        </button>
      </div>
    </nav>
  );
}

