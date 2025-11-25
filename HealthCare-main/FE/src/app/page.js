"use client";

import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { jwtDecode } from "jwt-decode";
import "@/styles/landing.css";

export default function LandingPage() {
  const router = useRouter();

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

  return (
    <div className="landing-page">
      <Navbar />

      {/* Hero Section */}
      <section id="home" className="hero-section">
  <div className="hero-content">
    <h1 className="hero-title">
      Your Health, Our <span className="highlight">Priority</span>
    </h1>
    <p className="hero-description">
      Experience exceptional healthcare with our state-of-the-art facilities
      and dedicated medical professionals. We're here to take care of you
      and your family.
    </p>
    <div className="hero-buttons">
      <button onClick={handleBookAppointment} className="btn-primary">
        Book Appointment
      </button>
      <button
        onClick={() => router.push("/auth/login")}
        className="btn-secondary"
      >
        Sign In
      </button>
    </div>
  </div>
</section>


      {/* About Section */}
      <section id="about" className="about-section">
        <div className="container">
          <h2 className="section-title">About Us</h2>
          <div className="about-content">
            <div className="about-text">
              <p className="about-description">
                HealthCare Pro is a leading healthcare provider committed to delivering
                exceptional medical services with compassion and excellence. Our team of
                experienced doctors, nurses, and healthcare professionals work tirelessly
                to ensure the best possible care for our patients.
              </p>
              <p className="about-description">
                With state-of-the-art facilities and cutting-edge medical technology,
                we provide comprehensive healthcare solutions tailored to your needs.
                Your health and wellbeing are our top priorities.
              </p>
              <div className="about-stats">
                <div className="stat-item">
                  <div className="stat-number">500+</div>
                  <div className="stat-label">Patients Served</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">50+</div>
                  <div className="stat-label">Expert Doctors</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">15+</div>
                  <div className="stat-label">Years Experience</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="services-section">
        <div className="container">
          <h2 className="section-title">Our Services</h2>
          <div className="services-grid">
            <div className="service-card">
              <div className="service-icon">👨‍⚕️</div>
              <h3 className="service-title">General Consultation</h3>
              <p className="service-description">
                Comprehensive health check-ups and consultations with our expert
                physicians to keep you healthy and informed.
              </p>
            </div>
            <div className="service-card">
              <div className="service-icon">💊</div>
              <h3 className="service-title">Specialist Care</h3>
              <p className="service-description">
                Access to specialized medical care across various fields including
                cardiology, pediatrics, and more.
              </p>
            </div>
            <div className="service-card">
              <div className="service-icon">📋</div>
              <h3 className="service-title">Health Checkups</h3>
              <p className="service-description">
                Regular health screenings and preventive care to catch issues early
                and maintain optimal health.
              </p>
            </div>
            <div className="service-card">
              <div className="service-icon">🏥</div>
              <h3 className="service-title">Emergency Care</h3>
              <p className="service-description">
                24/7 emergency medical services with rapid response and expert care
                when you need it most.
              </p>
            </div>
            <div className="service-card">
              <div className="service-icon">💉</div>
              <h3 className="service-title">Lab Tests</h3>
              <p className="service-description">
                Advanced laboratory testing and diagnostics for accurate diagnosis
                and treatment planning.
              </p>
            </div>
            <div className="service-card">
              <div className="service-icon">💊</div>
              <h3 className="service-title">Follow-up Care</h3>
              <p className="service-description">
                Ongoing monitoring and follow-up appointments to ensure your recovery
                and continued wellbeing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Get Started?</h2>
            <p className="cta-description">
              Book your appointment today and take the first step towards better health.
            </p>
            <button onClick={handleBookAppointment} className="btn-primary btn-large">
              Book Appointment Now
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <h3 className="footer-title">HealthCare Pro</h3>
              <p className="footer-description">
                Your trusted partner in healthcare. We're committed to providing
                exceptional medical care for you and your family.
              </p>
            </div>
            <div className="footer-section">
              <h4 className="footer-heading">Quick Links</h4>
              <ul className="footer-links">
                <li>
                  <button onClick={() => router.push("/auth/login")}>Sign In</button>
                </li>
                <li>
                  <button onClick={() => router.push("/auth/register")}>
                    Register
                  </button>
                </li>
                <li>
                  <button onClick={handleBookAppointment}>Book Appointment</button>
                </li>
              </ul>
            </div>
            <div className="footer-section">
              <h4 className="footer-heading">Contact</h4>
              <p className="footer-info">Email: info@healthcarepro.com</p>
              <p className="footer-info">Phone: (555) 123-4567</p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 HealthCare Pro. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
