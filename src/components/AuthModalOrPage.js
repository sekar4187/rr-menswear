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

function generateSixDigitOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function AuthScreen({ onSuccess }) {
  const [mode, setMode] = useState("login"); // "login" | "register" | "forgot"
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    emailOrPhone: "",
    password: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const resetOtpState = () => {
    setOtpSent(false);
    setGeneratedOtp("");
    setEnteredOtp("");
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg("");
    setInfoMsg("");
    resetOtpState();
    setFormData((prev) => ({
      ...prev,
      password: "",
      newPassword: "",
      confirmNewPassword: "",
    }));
  };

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

  const handleSendRegisterOtp = () => {
    setErrorMsg("");
    setInfoMsg("");

    const cleanName = formData.name.trim();
    const cleanPhone = formData.phone.trim();
    const cleanEmail = formData.emailOrPhone.trim().toLowerCase();

    if (!cleanName || !cleanPhone || !cleanEmail || formData.password.length < 6) {
      setErrorMsg(
        "Please enter full name, phone number, email address, and a password (at least 6 characters)."
      );
      return;
    }

    const users = getUsersList();
    const alreadyExists = users.some(
      (u) =>
        u.phone === cleanPhone ||
        u.emailOrPhone.toLowerCase() === cleanEmail
    );

    if (alreadyExists) {
      setErrorMsg(
        "This phone or email is already registered. Only one registration is allowed per customer."
      );
      return;
    }

    const otp = generateSixDigitOtp();
    setGeneratedOtp(otp);
    setEnteredOtp("");
    setOtpSent(true);
    setInfoMsg(`Registration OTP sent to ${cleanEmail} (Demo OTP: ${otp})`);
  };

  const handleVerifyRegisterOtp = (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!otpSent) {
      handleSendRegisterOtp();
      return;
    }

    if (enteredOtp.trim() !== generatedOtp) {
      setErrorMsg("Invalid OTP. Please enter the 6-digit registration OTP.");
      return;
    }

    const cleanName = formData.name.trim();
    const cleanPhone = formData.phone.trim();
    const cleanEmail = formData.emailOrPhone.trim().toLowerCase();

    const users = getUsersList();
    const alreadyExists = users.some(
      (u) =>
        u.phone === cleanPhone ||
        u.emailOrPhone.toLowerCase() === cleanEmail
    );

    if (alreadyExists) {
      setErrorMsg("This account is already registered. Please log in instead.");
      return;
    }

    const newUser = {
      name: cleanName,
      phone: cleanPhone,
      emailOrPhone: cleanEmail,
      password: formData.password,
    };

    const updatedUsers = [...users, newUser];
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newUser));
    resetOtpState();
    onSuccess(newUser);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    const users = getUsersList();
    const identifier = formData.emailOrPhone.trim().toLowerCase();

    const matchedUser = users.find(
      (u) =>
        (u.emailOrPhone.toLowerCase() === identifier ||
          u.phone.toLowerCase() === identifier) &&
        u.password === formData.password
    );

    if (!matchedUser) {
      setErrorMsg("Invalid credentials. If you are new, please register first.");
      return;
    }

    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(matchedUser));
    onSuccess(matchedUser);
  };

  const handleSendResetOtp = () => {
    setErrorMsg("");
    setInfoMsg("");

    const identifier = formData.emailOrPhone.trim().toLowerCase();
    if (!identifier) {
      setErrorMsg("Please enter your registered email or phone number.");
      return;
    }

    const users = getUsersList();
    const existingUser = users.find(
      (u) =>
        u.emailOrPhone.toLowerCase() === identifier ||
        u.phone.toLowerCase() === identifier
    );

    if (!existingUser) {
      setErrorMsg("No registered account found with this email or phone number.");
      return;
    }

    const otp = generateSixDigitOtp();
    setGeneratedOtp(otp);
    setEnteredOtp("");
    setOtpSent(true);
    setInfoMsg(`Reset OTP sent to ${existingUser.emailOrPhone} (Demo OTP: ${otp})`);
  };

  const handleUpdatePasswordWithOtp = (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!otpSent) {
      handleSendResetOtp();
      return;
    }

    if (enteredOtp.trim() !== generatedOtp) {
      setErrorMsg("Invalid OTP. Please enter the 6-digit reset OTP.");
      return;
    }

    if (formData.newPassword.length < 6) {
      setErrorMsg("New password must be at least 6 characters.");
      return;
    }

    if (formData.newPassword !== formData.confirmNewPassword) {
      setErrorMsg("New password and confirm password do not match.");
      return;
    }

    const identifier = formData.emailOrPhone.trim().toLowerCase();
    const users = getUsersList();
    const updatedUsers = users.map((u) =>
      u.emailOrPhone.toLowerCase() === identifier ||
      u.phone.toLowerCase() === identifier
        ? { ...u, password: formData.newPassword }
        : u
    );

    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    resetOtpState();
    setFormData((prev) => ({
      ...prev,
      password: "",
      newPassword: "",
      confirmNewPassword: "",
    }));
    setMode("login");
    setInfoMsg("Password updated successfully! Please log in with your new password.");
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
      {mode !== "forgot" && (
        <div style={{ display: "flex", gap: "10px", marginBottom: "18px" }}>
          <button
            type="button"
            onClick={() => switchMode("login")}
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
            onClick={() => switchMode("register")}
            style={{
              flex: 1,
              padding: "8px",
              fontWeight: mode === "register" ? "700" : "400",
            }}
          >
            Register
          </button>
        </div>
      )}

      <h2>
        {mode === "login"
          ? "Login to R&R Menswear"
          : mode === "register"
          ? "Create R&R Menswear Account"
          : "Reset Password"}
      </h2>

      {errorMsg && (
        <p style={{ color: "#c62828", fontWeight: 600, marginBottom: "12px" }}>
          {errorMsg}
        </p>
      )}

      {infoMsg && (
        <p style={{ color: "#1b5e20", fontWeight: 600, marginBottom: "12px" }}>
          {infoMsg}
        </p>
      )}

      {mode === "register" && (
        <form
          onSubmit={handleVerifyRegisterOtp}
          style={{ display: "flex", flexDirection: "column", gap: "12px" }}
        >
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            disabled={otpSent}
            required
          />
          <input
            type="tel"
            name="phone"
            placeholder="Phone / WhatsApp Number"
            value={formData.phone}
            onChange={handleChange}
            disabled={otpSent}
            required
          />
          <input
            type="text"
            name="emailOrPhone"
            placeholder="Email Address (for login)"
            value={formData.emailOrPhone}
            onChange={handleChange}
            disabled={otpSent}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Create Password"
            value={formData.password}
            onChange={handleChange}
            disabled={otpSent}
            required
          />

          {!otpSent ? (
            <button type="button" onClick={handleSendRegisterOtp}>
              Send OTP
            </button>
          ) : (
            <>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                value={enteredOtp}
                onChange={(e) =>
                  setEnteredOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                required
              />
              <button type="submit">Verify OTP &amp; Register</button>
            </>
          )}
        </form>
      )}

      {mode === "login" && (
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
          <button
            type="button"
            onClick={() => switchMode("forgot")}
            style={{
              background: "none",
              border: "none",
              color: "#111",
              textDecoration: "underline",
              cursor: "pointer",
              padding: "4px 0",
              textAlign: "center",
            }}
          >
            Forgot Password?
          </button>
        </form>
      )}

      {mode === "forgot" && (
        <form
          onSubmit={handleUpdatePasswordWithOtp}
          style={{ display: "flex", flexDirection: "column", gap: "12px" }}
        >
          <input
            type="text"
            name="emailOrPhone"
            placeholder="Registered Email or Phone Number"
            value={formData.emailOrPhone}
            onChange={handleChange}
            disabled={otpSent}
            required
          />

          {!otpSent ? (
            <button type="button" onClick={handleSendResetOtp}>
              Send OTP
            </button>
          ) : (
            <>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                value={enteredOtp}
                onChange={(e) =>
                  setEnteredOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                required
              />

              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  name="newPassword"
                  placeholder="New Password"
                  value={formData.newPassword}
                  onChange={handleChange}
                  style={{ flex: 1 }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <input
                type={showPassword ? "text" : "password"}
                name="confirmNewPassword"
                placeholder="Confirm New Password"
                value={formData.confirmNewPassword}
                onChange={handleChange}
                required
              />

              <button type="submit">Update Password</button>
            </>
          )}

          <button
            type="button"
            onClick={() => switchMode("login")}
            style={{
              background: "none",
              border: "none",
              color: "#111",
              textDecoration: "underline",
              cursor: "pointer",
              padding: "4px 0",
              textAlign: "center",
            }}
          >
            Back to Login
          </button>
        </form>
      )}
    </div>
  );
}

export default AuthScreen;