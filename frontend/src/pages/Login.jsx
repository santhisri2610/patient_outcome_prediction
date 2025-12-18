import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import LoginImg from "../assets/login.jpg";
import { loginUser } from "../api";

export default function Login({ onLoginSuccess }) {
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // 🔐 Hardcoded admin credentials
  const ADMIN_EMAIL = "eicug621@gmail.com";
  const ADMIN_PASSWORD = "kmce123$";

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // =============================
      // 1️⃣ ADMIN LOGIN
      // =============================
      if (usernameOrEmail === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        alert("✅ Welcome Admin!");
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("isAdmin", "true");
        localStorage.setItem("username", "Admin");
        localStorage.setItem("role", "Admin");

        if (onLoginSuccess) onLoginSuccess("Admin", true);
        navigate("/admin-dashboard");
        return;
      }

      // =============================
      // 2️⃣ NORMAL LOGIN (Doctor / Patient)
      // =============================
      const response = await loginUser({
        username_or_email: usernameOrEmail,
        password,
      });

      console.log("Backend Login Response:", response);
      console.log("User Role 👉", response.user?.role);

      const user = response.user;

      const username =
        user.username && user.username.trim() !== ""
          ? user.username
          : user.email
          ? user.email.split("@")[0]
          : "User";

      // ✅ Store login info
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("isAdmin", "false");
      localStorage.setItem("username", username);
      localStorage.setItem("email", user.email);
      localStorage.setItem("role", user.role); // ⭐ IMPORTANT
      localStorage.setItem("token", response.token || "");

      alert(response.message || "Login successful!");

      if (onLoginSuccess) onLoginSuccess(username, false);

      // =============================
      // 🔀 ROLE-BASED REDIRECT
      // =============================
      if (user.role === "Doctor") {
        navigate("/doctor-dashboard");
      } else {
        navigate("/dashboard"); // Patient/User dashboard
      }
    } catch (err) {
      console.error("Login Error:", err);
      if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#f8f9fa",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* LEFT IMAGE */}
      <div style={{ flex: 1 }}>
        <img
          src={LoginImg}
          alt="Login"
          style={{ width: "100%", height: "100vh", objectFit: "cover" }}
        />
      </div>

      {/* RIGHT FORM */}
      <div
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <form
          onSubmit={handleLogin}
          style={{
            backgroundColor: "#fff",
            padding: "50px",
            borderRadius: "16px",
            boxShadow: "0 4px 18px rgba(0,0,0,0.15)",
            width: "460px",
          }}
        >
          <h3 style={{ textAlign: "center", marginBottom: 20 }}>
            Welcome Back!
          </h3>

          {error && <p style={{ color: "red" }}>{error}</p>}

          <input
            type="text"
            placeholder="Username or Email"
            value={usernameOrEmail}
            onChange={(e) => setUsernameOrEmail(e.target.value)}
            required
            style={{ width: "100%", padding: 14, marginBottom: 15 }}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: "100%", padding: 14, marginBottom: 15 }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: 14,
              backgroundColor: "#1b5686",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              fontSize: 18,
            }}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <p style={{ marginTop: 20, textAlign: "center" }}>
            New User?{" "}
            <span
              style={{ color: "blue", cursor: "pointer" }}
              onClick={() => navigate("/register")}
            >
              Register
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}
