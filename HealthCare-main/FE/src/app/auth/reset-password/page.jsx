"use client";
import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import api from "@/lib/axios";
import "@/styles/login.css";

export default function ResetPasswordPage() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");

    // Check if passwords match
    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match. Please try again.");
      setIsLoading(false);
      return;
    }

    // Check password length
    if (newPassword.length < 6) {
      setMessage("Password must be at least 6 characters long.");
      setIsLoading(false);
      return;
    }

    if (!token) {
      setMessage("Invalid reset link. Please request a new password reset.");
      setIsLoading(false);
      return;
    }

    try {
      const res = await api.post("auth/reset-password", {
        token,
        newPassword,
      });
      
      if (res.data.success) {
        setMessage(res.data.message || "Password reset successfully! Redirecting to login...");
        setTimeout(() => {
          router.push("/auth/login");
        }, 2000);
      } else {
        setMessage(res.data.message || "Reset failed. Token may be expired.");
      }
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || "Reset failed. Token may be expired.");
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
          <h1 className="login-title">Reset Password</h1>
          <p className="login-subtitle">
            Enter your new password
          </p>
        </div>

        {/* Reset Password Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="new-password" className="form-label">
              New Password
            </label>
            <input
              type="password"
              className="form-input"
              id="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter your new password"
              required
              minLength={6}
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirm-password" className="form-label">
              Confirm New Password
            </label>
            <input
              type="password"
              className="form-input"
              id="confirm-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your new password"
              required
              minLength={6}
            />
          </div>

          {/* Message Display */}
          {message && (
            <div className={`message ${
              message.includes('successfully') || message.includes('success') ? 'success' :
              message.includes('Invalid') || message.includes('failed') || message.includes('expired') || message.includes('wrong') ? 'error' :
              message.includes('match') ? 'warning' :
              'info'
            }`}>
              {message}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="login-button"
            disabled={isLoading || !token}
          >
            {isLoading ? "Resetting..." : "Reset Password"}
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