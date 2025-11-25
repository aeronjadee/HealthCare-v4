"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { useAdminSection } from "@/context/AdminSectionContext";
import "@/styles/admin.css";

export default function AdminPageContent() {
  const router = useRouter();
  const { activeSection } = useAdminSection();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState("");
  const [appointmentFilter, setAppointmentFilter] = useState("all"); // Filter by status
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const appointmentsPerPage = 8;

  const [newUser, setNewUser] = useState({
    username: "",
    email: "",
    password: "",
    role: "patient",
  });

  // ✅ Fetch dashboard, users, appointments
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get("admin/dashboard");
        if (res.data.success) setStats(res.data.data.statistics);
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      }
    };

    const fetchUsers = async () => {
      try {
        const res = await api.get("admin/users");
        if (res.data.success) setUsers(res.data.data.users);
      } catch (error) {
        console.error("Users fetch error:", error);
      }
    };

    const fetchAppointments = async () => {
      try {
        const res = await api.get("admin/appointments");
        if (res.data.success) setAppointments(res.data.data);
      } catch (error) {
        console.error("Appointments fetch error:", error);
      }
    };

    fetchDashboard();
    fetchUsers();
    fetchAppointments();
  }, []);

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
    } catch (error) {}
    router.push("/");
  };

  // ✅ Create new user
  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("admin/users", newUser);
      if (res.data.success) {
        setMessage("User created successfully!");
        setUsers((prev) => [res.data.data, ...prev]);
        setNewUser({ username: "", email: "", password: "", role: "patient" });
      } else {
        setMessage(res.data.message || "Failed to create user.");
      }
    } catch (error) {
      console.error("Create user error:", error);
      setMessage("Something went wrong while creating user.");
    }
  };

  // ✅ Delete user
  const handleDelete = async (userId) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      const res = await api.delete(`admin/users/${userId}`);
      if (res.data.success) {
        setMessage("User deleted successfully!");
        setUsers((prev) => prev.filter((u) => u.id !== userId));
      } else {
        setMessage(res.data.message || "Failed to delete user.");
      }
    } catch (error) {
      console.error("Delete user error:", error);
      setMessage("Something went wrong while deleting.");
    }
  };

  // ✅ Delete appointment
  const handleDeleteAppointment = async (id) => {
    if (!confirm("Are you sure you want to permanently delete this appointment? This action cannot be undone.")) return;

    try {
      const res = await api.delete(`admin/appointments/${id}`);
      if (res.data.success) {
        setMessage("Appointment deleted successfully!");
        // Remove the appointment from the list
        setAppointments((prev) => prev.filter((a) => a.id !== id));
      } else {
        setMessage(res.data.message || "Failed to delete appointment.");
      }
    } catch (error) {
      console.error("Delete appointment error:", error);
      setMessage("Error deleting appointment.");
    }
  };

  const updateAppointmentStatus = async (
    id,
    action,
    nextStatus,
    successMessage,
    failureFallback = "Failed to update appointment status."
  ) => {
    try {
      const res = await api.put(`admin/appointments/${id}/${action}`);
      if (res.data.success) {
        setMessage(successMessage);
        setAppointments((prev) =>
          prev.map((appt) => (appt.id === id ? { ...appt, status: nextStatus } : appt))
        );
      } else {
        setMessage(res.data.message || failureFallback);
      }
    } catch (error) {
      console.error(`${action} appointment error:`, error);
      setMessage(failureFallback);
    }
  };

  const handleCompleteAppointment = (id) =>
    updateAppointmentStatus(id, "complete", "completed", "Appointment marked as completed.");

  const handleNoShowAppointment = (id) =>
    updateAppointmentStatus(id, "no-show", "no-show", "Appointment marked as no-show.");

  useEffect(() => {
    setCurrentPage(1);
  }, [appointmentFilter, searchTerm]);

  // Filter appointments by status and search term
  const statusFilteredAppointments =
    appointmentFilter === "all"
      ? appointments
      : appointments.filter((a) => a.status === appointmentFilter);

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredAppointments = normalizedSearch
    ? statusFilteredAppointments.filter((a) => {
        const haystack = [
          a.patient?.username,
          a.patient?.email,
          a.doctor?.username,
          a.doctor?.email,
          a.reason,
          a.status,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(normalizedSearch);
      })
    : statusFilteredAppointments;

  const totalPages = Math.max(1, Math.ceil(filteredAppointments.length / appointmentsPerPage));
  const startIndex = (currentPage - 1) * appointmentsPerPage;
  const paginatedAppointments = filteredAppointments.slice(
    startIndex,
    startIndex + appointmentsPerPage
  );

  const sectionVisible = (sectionId) =>
    activeSection === "all" || activeSection === sectionId;

  return (
    <div className="container">
      <h1>Admin Account</h1>

      {sectionVisible("stats") && (
        <>
          <h2 id="stats">Statistics</h2>
          {stats ? (
            <div className="stats">
              <p>Total Users: {stats.totalUsers}</p>
              <p>Admins: {stats.adminCount}</p>
              <p>Doctors: {stats.doctorCount}</p>
              <p>Patients: {stats.patientCount}</p>
            </div>
          ) : (
            <p>Loading statistics...</p>
          )}
        </>
      )}

      {sectionVisible("create-user") && (
        <>
          {/* ✅ Create User Form */}
          <h2 id="create-user">Create User (Doctor / Patient)</h2>
          <form onSubmit={handleCreateUser} className="form">
            <input
              type="text"
              placeholder="Username"
              value={newUser.username}
              onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              required
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            >
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
            </select>
            <button className="button" type="submit">Create</button>
          </form>
        </>
      )}

      {sectionVisible("user-management") && (
        <>
          {/* ✅ User Management */}
          <h2 id="user-management">User Management</h2>
          {users.length === 0 ? (
            <p>No users found.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.email}</td>
                    <td>{u.username}</td>
                    <td>{u.role}</td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="button delete"
                        onClick={() => handleDelete(u.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {sectionVisible("appointment-management") && (
        <>
      {/* ✅ Appointment Management */}
          <h2 id="appointment-management">Appointment Management</h2>
          
          {/* Filter by status */}
      <div style={{ marginBottom: "15px", display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <label style={{ fontWeight: "600", color: "#334155" }}>Filter by Status:</label>
          <select
            value={appointmentFilter}
            onChange={(e) => setAppointmentFilter(e.target.value)}
            style={{
              padding: "8px 12px",
              border: "2px solid #e0e0e0",
              borderRadius: "8px",
              fontSize: "14px",
              background: "#ffffff",
              cursor: "pointer"
            }}
          >
            <option value="all">All Appointments</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
            <option value="no-show">No Show</option>
          </select>
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search patient, doctor, reason..."
          style={{
            flex: 1,
            minWidth: "220px",
            padding: "8px 12px",
            border: "2px solid #e0e0e0",
            borderRadius: "8px",
            fontSize: "14px",
            background: "#ffffff"
          }}
        />
        <span style={{ color: "#64748b", fontSize: "14px" }}>
          ({filteredAppointments.length} appointment{filteredAppointments.length !== 1 ? 's' : ''})
        </span>
          </div>

      {filteredAppointments.length === 0 ? (
        <p style={{ padding: "20px", textAlign: "center", color: "#64748b" }}>
          No appointments found{appointmentFilter !== "all" ? ` with status "${appointmentFilter}"` : ""}.
        </p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th>Reason</th>
              <th>Lab Results</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedAppointments.map((a) => (
              <tr key={a.id}>
                <td>
                  <div>
                    <strong>{a.patient?.username || "N/A"}</strong>
                    <br />
                    <small style={{ color: "#64748b", fontSize: "12px" }}>
                      {a.patient?.email || ""}
                    </small>
                  </div>
                </td>
                <td>
                  <div>
                    <strong>{a.doctor?.username || "N/A"}</strong>
                    <br />
                    <small style={{ color: "#64748b", fontSize: "12px" }}>
                      {a.doctor?.email || ""}
                    </small>
                  </div>
                </td>
                <td>{a.date ? new Date(a.date).toLocaleDateString() : "N/A"}</td>
                <td>{a.time || "N/A"}</td>
                <td>
                  <span className={`status-${a.status?.toLowerCase() || 'pending'}`}>
                    {a.status?.charAt(0).toUpperCase() + a.status?.slice(1) || 'Pending'}
                  </span>
                </td>
                <td>
                  <div style={{ maxWidth: "200px", wordWrap: "break-word" }}>
                    {a.reason || <span style={{ color: "#64748b", fontStyle: "italic" }}>No reason provided</span>}
                  </div>
                </td>
                <td>
                  {a.labResults ? (
                    <div style={{ maxWidth: "200px", wordWrap: "break-word", fontSize: "13px" }}>
                      {a.labResults.length > 100
                        ? `${a.labResults.substring(0, 100)}...`
                        : a.labResults}
                    </div>
                  ) : (
                    <span style={{ color: "#64748b", fontStyle: "italic", fontSize: "13px" }}>
                      No lab results
                    </span>
                  )}
                </td>
                <td>
                  {a.status === "pending" || a.status === "confirmed" ? (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <button
                        className="button delete"
                        onClick={() => handleDeleteAppointment(a.id)}
                        style={{ fontSize: "12px", padding: "6px 12px" }}
                      >
                        Delete
                      </button>
                      <button
                        className="button confirm"
                        onClick={() => handleCompleteAppointment(a.id)}
                        style={{ fontSize: "12px", padding: "6px 12px" }}
                      >
                        Completed
                      </button>
                      <button
                        className="button warning"
                        onClick={() => handleNoShowAppointment(a.id)}
                        style={{ fontSize: "12px", padding: "6px 12px" }}
                      >
                        No Show
                      </button>
                    </div>
                  ) : (
                    <span style={{ color: "#94a3b8", fontSize: "13px" }}>
                      Actions available only for pending appointments
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {filteredAppointments.length > appointmentsPerPage && (
        <div style={{ marginTop: "16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <span style={{ color: "#475569", fontSize: "14px" }}>
            Page {currentPage} of {totalPages}
          </span>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              className="button"
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <button
              className="button"
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      )}
        </>
      )}

      {message && <p className="message">{message}</p>}
    </div>
  );
}
