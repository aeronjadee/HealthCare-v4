"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import "@/styles/login.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");
    
    try {
      const res = await api.post("auth/login", { email, password });
  
      if (res.data.success) {
        const { token, user } = res.data.data;
  
        localStorage.setItem("token", token);
        localStorage.setItem("role", user.role);
  
        setMessage("Login successful! Redirecting...");
  
        setTimeout(() => {
          if (user.role === "patient") {
            router.push("/patient/appointments/book");
          } else if (user.role === "doctor") {
            router.push("/doctor");
          } else if (user.role === "admin") {
            router.push("/admin");
          } else {
            router.push("/");
          }
        }, 1500);
      } else {
        setMessage(res.data.message || "Login failed");
      }
    } catch (error) {
      console.error("Login error:", error);
      setMessage("Invalid email or password. Please try again.");
    } finally { 
      setIsLoading(false);
    }
  };

  const goToRegister = () => {
    router.push("/auth/register");
  };

  const goToForgotPassword = () => {
    router.push("/auth/forgot-password");
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Header */}
        <div className="login-header">
          <div className="health-icon">🏥</div>
          <h1 className="login-title">HealthCare Pro</h1>
          <p className="login-subtitle">
            Sign in to your account
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <input
                type="email"
                className="form-input"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-input"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  style={{ paddingRight: "40px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  style={{
                    position: "absolute",
                    right: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "14px",
                    color: "#2563eb",
                    fontWeight: 600,
                  }}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {/* Forgot Password Link */}
              <div style={{ textAlign: "right", marginTop: "8px" }}>
                <button
                  type="button"
                  onClick={goToForgotPassword}
                  className="register-button"
                  style={{ 
                    background: "none", 
                    border: "none", 
                    padding: "0",
                    fontSize: "14px",
                    color: "#007bff",
                    cursor: "pointer",
                    textDecoration: "underline"
                  }}
                >
                  Forgot your password?
                </button>
              </div>
            </div>

            {/* Message Display */}
            {message && (
              <div className={`message ${
                message.includes('successful') || message.includes('sent') || message.includes('verified') ? 'success' :
                message.includes('Invalid') || message.includes('failed') || message.includes('wrong') ? 'error' :
                message.includes('password') || message.includes('match') ? 'warning' :
                'info'
              }`}>
                {message}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="login-button"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>

        {/* Register Link */}
        <div className="register-link">
          <p>
            Don't have an account?{" "}
            <button
              type="button"
              onClick={goToRegister}
              className="register-button"
            >
              Create Account
            </button>
          </p>
        </div>


      </div>
    </div>
  );
}
