import React from "react";
import { Link } from "react-router-dom";
import shirt from "../assets/shirt.jpg"

const FEATURED = [
  {
    id: 1,
    name: "Shirt's",
    image: shirt ,
  },
  {
    id: 2,
    name: "T-Shirt's",
    image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600",
  },
  {
    id: 3,
    name: "Pant's",
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600",
  },
  {
    id: 4,
    name: "Jacket's",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600",

  }
];

function Home() {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-banner">
        <div className="hero-content">
          <span className="hero-tag">R&amp;R MEN'SWEAR • 2026</span>
          <h1>Sharp Fits for Everyday Confidence.</h1>
          <p>
            Clean shirts, heavyweight tees, and tailored denim crafted for modern daily wear.
          </p>
          <Link to="/shop" className="hero-btn">
            Explore Collection
          </Link>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1617137968427-85924c800a22?w=900"
            alt="R&R Men's wear Collection"
          />
        </div>
      </section>

      {/* Featured Section */}
      <section className="featured-section">
        <div className="featured-header">
          <h2>Featured Picks</h2>
          <Link to="/shop" className="view-all">
            View All →
          </Link>
        </div>

        <div className="featured-grid">
          {FEATURED.map((item) => (
            
            <div className="featured-card" key={item.id}>
              <img src={item.image} alt={item.name} />
              <h3>{item.name}</h3>
              <p>{item.price}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;