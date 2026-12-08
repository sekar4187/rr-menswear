import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const USERS_STORAGE_KEY = "rr_menswear_users";
const SESSION_STORAGE_KEY = "rr_menswear_current_user";
const OWNER_PHONE = "9363666280";
const OWNER_EMAIL = "rajasekar03645@gmail.com";
const FORMSPREE_ENDPOINT = "https://formspree.io/f/YOUR_FORM_ID";

export function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}

export function logoutSavedUser() {
  localStorage.removeItem(SESSION_STORAGE_KEY);
  window.dispatchEvent(new Event("rr-auth-change"));
}

function generateSixDigitOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function detectRole(phone, emailOrPhone) {
  const cleanPhone = (phone || "").trim();
  const cleanId = (emailOrPhone || "").trim().toLowerCase();
  if (cleanPhone === OWNER_PHONE || cleanId === OWNER_EMAIL) {
    return "owner";
  }
  return "customer";
}

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const [currentUser, setCurrentUser] = useState(() => getSavedUser());
  const [mode, setMode] = useState("login"); // "login" | "register" | "forgot"
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    emailOrPhone: "",
    password: "",
  });
  const [forgotData, setForgotData] = useState({
    identifier: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const resetOtpFlow = () => {
    setOtpSent(false);
    setGeneratedOtp("");
    setEnteredOtp("");
  };

  const clearMessages = () => {
    setErrorMsg("");
    setSuccessMsg("");
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    resetOtpFlow();
    clearMessages();
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    clearMessages();
  };

  const handleForgotChange = (e) => {
    setForgotData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    clearMessages();
  };

  const getUsersList = () => {
    try {
      return JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  };

  const notifyOwner = async (eventType, user) => {
    if (FORMSPREE_ENDPOINT.includes("YOUR_FORM_ID")) return;
    if (user.role === "owner") return;

    try {
      await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          subject: `R&R Menswear - ${eventType}: ${user.name}`,
          activity: eventType,
          name: user.name,
          phone: user.phone,
          email: user.emailOrPhone,
          timestamp: new Date().toLocaleString("en-IN"),
        }),
      });
    } catch {
      // Ignore network error so auth flow is not blocked
    }
  };

  const completeAuth = (user) => {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    setCurrentUser(user);
    window.dispatchEvent(new Event("rr-auth-change"));
    if (user.role !== "owner") {
      navigate(redirectTo, { replace: true });
    }
  };

  // Step 1 of Registration: Validate duplicate email/phone and send OTP
  const handleSendRegisterOtp = () => {
    clearMessages();

    const cleanName = formData.name.trim();
    const cleanPhone = formData.phone.trim();
    const cleanEmail = formData.emailOrPhone.trim().toLowerCase();

    if (!cleanName || !cleanPhone || !cleanEmail || formData.password.length < 4) {
      setErrorMsg(
        "Please enter full name, phone number, email address, and a password (at least 4 characters)."
      );
      return;
    }

    const users = getUsersList();
    const alreadyExists = users.some(
      (u) =>
        u.phone === cleanPhone ||
        (u.emailOrPhone && u.emailOrPhone.toLowerCase() === cleanEmail)
    );

    if (alreadyExists) {
      setErrorMsg(
        "This phone number or email is already registered. Only one account is allowed per customer."
      );
      return;
    }

    const otp = generateSixDigitOtp();
    setGeneratedOtp(otp);
    setEnteredOtp("");
    setOtpSent(true);
    setSuccessMsg(`Registration OTP sent to ${cleanEmail} (Demo OTP: ${otp})`);
  };

  // Step 2 of Registration: Verify OTP and create single account
  const handleRegister = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!otpSent) {
      handleSendRegisterOtp();
      return;
    }

    if (enteredOtp.trim() !== generatedOtp) {
      setErrorMsg("Invalid OTP. Please enter the 6-digit registration OTP.");
      return;
    }

    const users = getUsersList();
    const cleanPhone = formData.phone.trim();
    const cleanEmail = formData.emailOrPhone.trim().toLowerCase();

    const alreadyExists = users.some(
      (u) =>
        u.phone === cleanPhone ||
        (u.emailOrPhone && u.emailOrPhone.toLowerCase() === cleanEmail)
    );

    if (alreadyExists) {
      setErrorMsg("This phone number or email is already registered. Please log in.");
      return;
    }

    const role = detectRole(cleanPhone, cleanEmail);
    const newUser = {
      name: formData.name.trim(),
      phone: cleanPhone,
      emailOrPhone: cleanEmail,
      password: formData.password,
      role,
      registeredAt: new Date().toLocaleString("en-IN"),
    };

    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...users, newUser]));
    resetOtpFlow();
    await notifyOwner("New Customer Registered", newUser);
    completeAuth(newUser);
  };

  // Customer / Owner Login
  const handleLogin = async (e) => {
    e.preventDefault();
    clearMessages();
    const users = getUsersList();
    const identifier = formData.emailOrPhone.trim().toLowerCase();

    const matchedUser = users.find(
      (u) =>
        ((u.emailOrPhone && u.emailOrPhone.toLowerCase() === identifier) ||
          (u.phone && u.phone.toLowerCase() === identifier)) &&
        u.password === formData.password
    );

    if (!matchedUser) {
      setErrorMsg("Invalid login credentials. Please register if you are a new user.");
      return;
    }

    const userWithRole = {
      ...matchedUser,
      role: matchedUser.role || detectRole(matchedUser.phone, matchedUser.emailOrPhone),
    };

    await notifyOwner("Customer Logged In", userWithRole);
    completeAuth(userWithRole);
  };

  // Step 1 of Forgot Password: Check registered user and send OTP
  const handleSendResetOtp = () => {
    clearMessages();

    const identifier = forgotData.identifier.trim().toLowerCase();
    if (!identifier) {
      setErrorMsg("Please enter your registered email or phone number.");
      return;
    }

    const users = getUsersList();
    const existingUser = users.find(
      (u) =>
        (u.emailOrPhone && u.emailOrPhone.toLowerCase() === identifier) ||
        (u.phone && u.phone.toLowerCase() === identifier)
    );

    if (!existingUser) {
      setErrorMsg("No account found with this email or phone number.");
      return;
    }

    const otp = generateSixDigitOtp();
    setGeneratedOtp(otp);
    setEnteredOtp("");
    setOtpSent(true);
    setSuccessMsg(`Reset OTP sent to ${existingUser.emailOrPhone} (Demo OTP: ${otp})`);
  };

  // Step 2 of Forgot Password: Verify OTP and update password
  const handleForgotPassword = (e) => {
    e.preventDefault();
    clearMessages();

    if (!otpSent) {
      handleSendResetOtp();
      return;
    }

    if (enteredOtp.trim() !== generatedOtp) {
      setErrorMsg("Invalid OTP. Please enter the 6-digit reset OTP.");
      return;
    }

    const identifier = forgotData.identifier.trim().toLowerCase();
    const newPwd = forgotData.newPassword;
    const confirmPwd = forgotData.confirmPassword;

    if (!identifier || !newPwd || !confirmPwd) {
      setErrorMsg("Please fill in all fields.");
      return;
    }

    if (newPwd.length < 4) {
      setErrorMsg("New password must be at least 4 characters long.");
      return;
    }

    if (newPwd !== confirmPwd) {
      setErrorMsg("New password and confirm password do not match.");
      return;
    }

    const users = getUsersList();
    const userIndex = users.findIndex(
      (u) =>
        (u.emailOrPhone && u.emailOrPhone.toLowerCase() === identifier) ||
        (u.phone && u.phone.toLowerCase() === identifier)
    );

    if (userIndex === -1) {
      setErrorMsg("No account found with this email or phone number.");
      return;
    }

    users[userIndex] = {
      ...users[userIndex],
      password: newPwd,
    };
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

    const matchedIdentifier = users[userIndex].emailOrPhone || users[userIndex].phone;
    setFormData((prev) => ({
      ...prev,
      emailOrPhone: matchedIdentifier,
      password: "",
    }));
    setForgotData({
      identifier: "",
      newPassword: "",
      confirmPassword: "",
    });
    resetOtpFlow();
    setMode("login");
    setSuccessMsg("Password updated successfully! Please log in with your new password.");
  };

  if (currentUser) {
    const allCustomers = getUsersList().filter((u) => u.role !== "owner");

    return (
      <section style={{ padding: "40px 24px", maxWidth: "650px", margin: "0 auto" }}>
        <h2>
          Welcome, {currentUser.name}{" "}
          {currentUser.role === "owner" ? "(Owner)" : ""}
        </h2>
        <p>Phone: {currentUser.phone}</p>
        <p>Email: {currentUser.emailOrPhone}</p>

        <button
          type="button"
          onClick={() => {
            logoutSavedUser();
            setCurrentUser(null);
          }}
          style={{ marginTop: "12px", padding: "8px 16px" }}
        >
          Logout
        </button>

        {currentUser.role === "owner" && (
          <div style={{ marginTop: "28px" }}>
            <h3>Registered Customers ({allCustomers.length})</h3>
            {allCustomers.length === 0 ? (
              <p>No customers registered yet.</p>
            ) : (
              <ul style={{ lineHeight: "1.8" }}>
                {allCustomers.map((c, idx) => (
                  <li key={idx}>
                    <strong>{c.name}</strong> — {c.phone} ({c.emailOrPhone}) —{" "}
                    {c.registeredAt}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    );
  }

  return (
    <section style={{ padding: "40px 24px", maxWidth: "420px", margin: "0 auto" }}>
      {mode !== "forgot" && (
        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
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
          ? "Register at R&R Menswear"
          : "Reset Password"}
      </h2>

      {errorMsg && (
        <p style={{ color: "#c62828", fontWeight: 600, marginBottom: "12px" }}>
          {errorMsg}
        </p>
      )}

      {successMsg && (
        <p style={{ color: "#2e7d32", fontWeight: 600, marginBottom: "12px" }}>
          {successMsg}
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
            placeholder="Email Address"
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
              <button type="button" onClick={resetOtpFlow}>
                Change Details
              </button>
            </>
          )}
        </form>
      ) : mode === "login" ? (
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
            onClick={() => {
              setForgotData((prev) => ({
                ...prev,
                identifier: formData.emailOrPhone,
              }));
              switchMode("forgot");
            }}
            style={{
              background: "none",
              border: "none",
              color: "#1565c0",
              textDecoration: "underline",
              cursor: "pointer",
              alignSelf: "flex-end",
              padding: "4px 0",
            }}
          >
            Forgot Password?
          </button>
        </form>
      ) : (
        <form
          onSubmit={handleForgotPassword}
          style={{ display: "flex", flexDirection: "column", gap: "12px" }}
        >
          <input
            type="text"
            name="identifier"
            placeholder="Registered Email or Phone Number"
            value={forgotData.identifier}
            onChange={handleForgotChange}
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
              <input
                type="password"
                name="newPassword"
                placeholder="New Password"
                value={forgotData.newPassword}
                onChange={handleForgotChange}
                required
              />
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm New Password"
                value={forgotData.confirmPassword}
                onChange={handleForgotChange}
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
              color: "#333",
              textDecoration: "underline",
              cursor: "pointer",
              padding: "4px 0",
            }}
          >
            Back to Login
          </button>
        </form>
      )}
    </section>
  );
}

export default Login;