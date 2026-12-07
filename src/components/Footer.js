import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="rr-footer">
      <div className="footer-brand">
        <h3>R&amp;R</h3>
        <p>Sharp everyday menswear crafted for comfort.</p>
      </div>

      <div className="footer-links">
        <Link to="/">Home</Link>
        <Link to="/shop">Shop</Link>
        <Link to="/about">About</Link>
        <Link to="/contact">Contact</Link>
      </div>
<p className="footer-copy">
  © 2026 R&amp;R Menswear • Crafted by Rajasekar Ramachandran (Tamil Nadu)
</p>
    </footer>
  );
}

export default Footer;