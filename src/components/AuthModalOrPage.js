import React, { useState } from "react";

const USERS_STORAGE_KEY = "rr_menswear_users";
const SESSION_STORAGE_KEY = "rr_menswear_current_user";

export function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}

export function logoutSavedUser() {
  localStorage.removeItem(SESSION_STORAGE_KEY);
}

function AuthScreen({ onSuccess }) {
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    emailOrPhone: "",
    password: "",
  });
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrorMsg("");
  };

  const getUsersList = () => {
    try {
      return JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    const users = getUsersList();

    const alreadyExists = users.some(
      (u) =>
        u.phone === formData.phone.trim() ||
        u.emailOrPhone.toLowerCase() === formData.emailOrPhone.trim().toLowerCase()
    );

    if (alreadyExists) {
      setErrorMsg("Indha phone / email already registered. Login pannunga.");
      return;
    }

    const newUser = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      emailOrPhone: formData.emailOrPhone.trim(),
      password: formData.password,
    };

    const updatedUsers = [...users, newUser];
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newUser));
    onSuccess(newUser);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const users = getUsersList();
    const identifier = formData.emailOrPhone.trim().toLowerCase();

    const matchedUser = users.find(
      (u) =>
        (u.emailOrPhone.toLowerCase() === identifier ||
          u.phone.toLowerCase() === identifier) &&
        u.password === formData.password
    );

    if (!matchedUser) {
      setErrorMsg("Invalid credentials. Pudhusa irundha Register pannunga.");
      return;
    }

    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(matchedUser));
    onSuccess(matchedUser);
  };

  return (
    <div
      style={{
        maxWidth: "420px",
        margin: "40px auto",
        padding: "24px",
        border: "1px solid #ddd",
        borderRadius: "8px",
      }}
    >
      <div style={{ display: "flex", gap: "10px", marginBottom: "18px" }}>
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setErrorMsg("");
          }}
          style={{
            flex: 1,
            padding: "8px",
            fontWeight: mode === "login" ? "700" : "400",
          }}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setErrorMsg("");
          }}
          style={{
            flex: 1,
            padding: "8px",
            fontWeight: mode === "register" ? "700" : "400",
          }}
        >
          Register
        </button>
      </div>

      <h2>
        {mode === "login"
          ? "Login to R&R Menswear"
          : "Create R&R Menswear Account"}
      </h2>

      {errorMsg && (
        <p style={{ color: "#c62828", fontWeight: 600, marginBottom: "12px" }}>
          {errorMsg}
        </p>
      )}

      {mode === "register" ? (
        <form
          onSubmit={handleRegister}
          style={{ display: "flex", flexDirection: "column", gap: "12px" }}
        >
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <input
            type="tel"
            name="phone"
            placeholder="Phone / WhatsApp Number"
            value={formData.phone}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="emailOrPhone"
            placeholder="Email Address (for login)"
            value={formData.emailOrPhone}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Create Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <button type="submit">Register &amp; Continue</button>
        </form>
      ) : (
        <form
          onSubmit={handleLogin}
          style={{ display: "flex", flexDirection: "column", gap: "12px" }}
        >
          <input
            type="text"
            name="emailOrPhone"
            placeholder="Email or Phone Number"
            value={formData.emailOrPhone}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <button type="submit">Login</button>
        </form>
      )}
    </div>
  );
}

export default AuthScreen;