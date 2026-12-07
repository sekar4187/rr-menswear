import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import BrandLogo from "./BrandLogo";
import { getSavedUser, logoutSavedUser } from "../pages/Login";

function Header() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getSavedUser());

  useEffect(() => {
    const syncUser = () => setUser(getSavedUser());
    window.addEventListener("rr-auth-change", syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener("rr-auth-change", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  const handleLogout = () => {
    logoutSavedUser();
    setUser(null);
    navigate("/login");
  };

  return (
    <header className="rr-header">
      <NavLink to="/" className="rr-logo-link">
        <BrandLogo />
      </NavLink>

      <nav className="rr-nav">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/shop">Shop</NavLink>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/contact">Contact</NavLink>

        {user ? (
          <>
            <span className="rr-user-greeting">Hi, {user.name}</span>
            <button type="button" className="rr-logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <NavLink to="/login">Login / Register</NavLink>
        )}
      </nav>
    </header>
  );
}

export default Header;