"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import "@/styles/login.css";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");
    
    try {
      const res = await api.post("auth/forgot-password", { email });
      
      if (res.data.success) {
        setMessage(res.data.message || "Password reset email sent. Please check your inbox.");
      } else {
        setMessage(res.data.message || "Failed to send reset email");
      }
    } catch (err) {
      console.error("Forgot password error:", err);
      
      // Handle network errors specifically
      if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
        setMessage("Cannot connect to server. Please make sure the backend server is running on http://localhost:5000");
      } else if (err.response?.data?.message) {
        setMessage(err.response.data.message);
      } else {
        setMessage("Failed to send reset email. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const goToLogin = () => {
    router.push("/auth/login");
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Header */}
        <div className="login-header">
          <div className="health-icon">🏥</div>
          <h1 className="login-title">Forgot Password</h1>
          <p className="login-subtitle">
            Enter your email to receive a password reset link
          </p>
        </div>

        {/* Forgot Password Form */}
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
              placeholder="Enter your email address"
              required
            />
          </div>

          {/* Message Display */}
          {message && (
            <div className={`message ${
              message.includes('sent') || message.includes('successfully') ? 'success' :
              message.includes('Failed') || message.includes('error') || message.includes('wrong') ? 'error' :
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
            {isLoading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        {/* Back to Login Link */}
        <div className="register-link">
          <button
            type="button"
            onClick={goToLogin}
            className="register-button"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}