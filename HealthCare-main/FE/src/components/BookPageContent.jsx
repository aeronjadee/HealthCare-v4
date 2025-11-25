"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import "@/styles/bookAppointment.css";

export default function BookPageContent() {
  const router = useRouter();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");
  const [labResults, setLabResults] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await api.get("doctors");
        if (res.data.success) {
          setDoctors(res.data.data);
        }
      } catch (error) {
        console.error("Error fetching doctors:", error);
      }
    };

    fetchDoctors();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!doctorId) {
      setMessage("Please select a doctor");
      return;
    }

    try {
      const res = await api.post("appointments", {
        doctorId,
        date,
        time,
        reason,
        labResults,
      });

      if (res.data.success) {
        setMessage("Appointment booked successfully!");
        setDoctorId("");
        setDate("");
        setTime("");
        setReason("");
        setLabResults("");
      } else {
        setMessage(res.data.message || "Failed to book appointment");
      }
    } catch (error) {
      console.error("Book appointment error:", error);
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleViewAppointments = () => {
    router.push("/patient/appointments/mine");
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
    } catch (e) {}
    router.push("/");
  };

  return (
    <div className="container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <h1>Book Appointment</h1>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button className="button" type="button" onClick={handleViewAppointments}>
            My Appointments
          </button>
          <button className="button" type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="label">Choose Doctor:</label>
          <select
            className="select"
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            required
          >
            <option value="">-- Select a Doctor --</option>
            {doctors.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.username} ({doc.email})
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="label">Date:</label>
          <input
            className="input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="label">Time:</label>
          <input
            className="input"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="label">Reason:</label>
          <input
            className="input"
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="label">Lab Results (Optional):</label>
          <textarea
            className="input"
            value={labResults}
            onChange={(e) => setLabResults(e.target.value)}
            placeholder="Enter any lab results or test reports..."
            rows="4"
          />
        </div>

        <button className="button" type="submit">
          Book Appointment
        </button>
      </form>

      {message && <p className="message">{message}</p>}
    </div>
  );
}


