"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import "@/styles/register.css";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("patient");
  const [profession, setProfession] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate doctor-specific fields
    if (role === "doctor") {
      if (!profession.trim()) {
        setMessage("Profession is required for doctor registration");
        return;
      }
      if (!yearsOfExperience || parseInt(yearsOfExperience) < 0) {
        setMessage("Years of experience must be a positive number");
        return;
      }
    }

    try {
      const registerData = {
        username,
        email,
        password,
        role,
      };

      // Add doctor-specific fields if registering as doctor
      if (role === "doctor") {
        registerData.profession = profession;
        registerData.yearsOfExperience = parseInt(yearsOfExperience);
      }

      const res = await api.post("/auth/register", registerData);

      if (res.data.success) {
        setMessage("Registration successful! Redirecting to login...");
        setTimeout(() => router.push("/auth/login"), 1500);
      } else {
        setMessage(res.data.message || "Registration failed");
      }
    } catch (error) {
      console.error("Register error:", error);
      if (error.response?.data?.message) {
        setMessage(error.response.data.message);
      } else if (error.response?.data?.errors) {
        setMessage(error.response.data.errors.join(", "));
      } else {
      setMessage("Something went wrong");
      }
    }
  };

  return (
    <div className="container">
      <h1>Register</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="label">Register as:</label>
          <select
            className="input"
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              // Clear doctor-specific fields when switching to patient
              if (e.target.value === "patient") {
                setProfession("");
                setYearsOfExperience("");
              }
            }}
            required
          >
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
          </select>
        </div>

        <div className="form-group">
          <label className="label">Username:</label>
          <input
            className="input"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="label">Email:</label>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="label">Password:</label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </div>

        {role === "doctor" && (
          <>
            <div className="form-group">
              <label className="label">Profession:</label>
              <input
                className="input"
                type="text"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                placeholder="e.g., Cardiology, Pediatrics, General Medicine"
                required={role === "doctor"}
              />
            </div>

            <div className="form-group">
              <label className="label">Years of Experience:</label>
              <input
                className="input"
                type="number"
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(e.target.value)}
                placeholder="e.g., 5"
                min="0"
                required={role === "doctor"}
              />
            </div>
          </>
        )}

        <button className="button" type="submit">
          Register
        </button>
      </form>

      {message && (
        <p className={`message ${message.includes("successful") ? "success" : "error"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
