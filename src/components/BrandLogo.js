import React from "react";

function BrandLogo({ light = false }) {
  const redColor = "#C81E1E";
  const darkColor = light ? "#F5F5F5" : "#111111";

  return (
    <div className="rr-custom-logo" aria-label="R&R Menswear">
      <div className="rr-logo-stack">
        <div className="rr-brand-main">
          <span className="rr-letter-r" style={{ color: redColor }}>
            R
          </span>
          <span className="rr-amp" style={{ color: darkColor }}>
            &amp;
          </span>
          <span className="rr-letter-r" style={{ color: redColor }}>
            R
          </span>
        </div>
        <span className="rr-brand-sub" style={{ color: darkColor }}>
          MEN'S WEAR
        </span>
      </div>
    </div>
  );
}

export default BrandLogo;