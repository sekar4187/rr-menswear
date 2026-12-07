import React from "react";
import { Link } from "react-router-dom";

function About() {
  return (
    <section className="about-page">
      <div className="about-hero">
        <span className="about-tag">OUR STORY • R&amp;R</span>
        <h1>Built on Clean Cuts and Honest Fabrics.</h1>
        <p>
  Founded by Rajasekar Ramachandran ,
  R&amp;R menswear focuses on everyday essentials that fit sharp and feel
  breathable across Tamil Nadu seasons.
</p>
      </div>

      <div className="about-pillars">
        <div className="pillar-card">
          <h3>Breathable Fabrics</h3>
          <p>Combed cotton, linen blends, and durable denim picked for daily comfort.</p>
        </div>
        <div className="pillar-card">
          <h3>Balanced Fit</h3>
          <p>Structured shoulders and clean lengths without tight or boxy extremes.</p>
        </div>
        <div className="pillar-card">
          <h3>Everyday Value</h3>
          <p>Direct pricing on core wardrobe staples you can wear week after week.</p>
        </div>
      </div>

      <div className="about-cta">
        <Link to="/shop" className="hero-btn">
          Browse Shop
        </Link>
        <Link to="/contact" className="outline-btn">
          Talk to Us
        </Link>
      </div>
    </section>
  );
}

export default About;