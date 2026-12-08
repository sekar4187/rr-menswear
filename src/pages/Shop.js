import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import SearchBar from "../components/SearchBar";
import Blueshirt from "../assets/shirt.jpg";

const API_URL = "https://6b16c3fc4dc1db2e1e17ca15.mockapi.io/products";
const PRODUCTS_STORAGE_KEY = "rr_menswear_products";
const CART_STORAGE_KEY = "rr_menswear_cart";

const DEFAULT_PRODUCTS = [
  {
    id: "1",
    name: "Classic Black Tee",
    category: "T-Shirts",
    price: 699,
    sizes: ["S", "M", "L", "XL"],
    image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600",
  },
  {
    id: "2",
    name: "Indigo Slim Denim",
    category: "Jeans",
    price: 1599,
    sizes: ["30", "32", "34", "36"],
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600",
  },
  {
    id: "3",
    name: "Minimal Utility Jacket",
    category: "Jackets",
    price: 2299,
    sizes: ["M", "L", "XL"],
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600",
  },
  {
    id: "4",
    name: "Navy Blue Shirt",
    category: "Shirts",
    price: 1299,
    sizes: ["S", "M", "L", "XL"],
    image: Blueshirt,
  },
  {
    id: "5",
    name: "Navy Blue Shirt",
    category: "Shirts",
    price: 1299,
    sizes: ["S", "M", "L", "XL"],
    image: Blueshirt,
  },
  {
    id: "6",
    name: "Navy Blue Shirt",
    category: "Shirts",
    price: 1299,
    sizes: ["S", "M", "L", "XL"],
    image: Blueshirt,
  },
  {
    id: "7",
    name: "Olive Linen Shirt",
    category: "Shirts",
    price: 1399,
    sizes: ["S", "M", "L", "XL"],
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600",
  },
  {
    id: "8",
    name: "Olive Linen Shirt",
    category: "Shirts",
    price: 1399,
    sizes: ["S", "M", "L", "XL"],
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600",
  },
];

function normalizeProducts(list) {
  return list.map((item, idx) => ({
    id: String(item.id ?? idx + 1),
    name: item.name || "Menswear Item",
    category: item.category || "Shirts",
    price: Number(item.price) || 0,
    sizes: Array.isArray(item.sizes)
      ? item.sizes
      : typeof item.sizes === "string" && item.sizes.trim()
      ? item.sizes.split(",").map((s) => s.trim())
      : ["S", "M", "L", "XL"],
    image: item.image || Blueshirt,
  }));
}

function Shop() {
  const navigate = useNavigate();

  const [products, setProducts] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PRODUCTS_STORAGE_KEY));
      return Array.isArray(saved) && saved.length > 0
        ? normalizeProducts(saved)
        : DEFAULT_PRODUCTS;
    } catch {
      return DEFAULT_PRODUCTS;
    }
  });

  const [cart, setCart] = useState(() => {
    try {
      const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
      return Array.isArray(savedCart) ? savedCart : [];
    } catch {
      return [];
    }
  });

  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSizes, setSelectedSizes] = useState({});
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    axios
      .get(API_URL)
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          const formatted = normalizeProducts(res.data);
          setProducts(formatted);
          localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(formatted));
        }
      })
      .catch((err) => {
        console.error("MockAPI fetch error:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const categories = ["All", "Shirts", "T-Shirts", "Jeans", "Jackets"];

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "All" ||
      product.category.toLowerCase() === selectedCategory.toLowerCase();

    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const handleSizeSelect = (productId, size) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const handleAddToCart = (product) => {
    const chosenSize =
      selectedSizes[product.id] || (product.sizes && product.sizes[0]) || "M";

    let existingCart = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
      if (Array.isArray(parsed)) existingCart = parsed;
    } catch {
      existingCart = [];
    }

    const updatedCart = [...existingCart];
    const existingIndex = updatedCart.findIndex(
      (item) => String(item.id) === String(product.id) && item.size === chosenSize
    );

    if (existingIndex > -1) {
      updatedCart[existingIndex] = {
        ...updatedCart[existingIndex],
        quantity: (updatedCart[existingIndex].quantity || 1) + 1,
      };
    } else {
      updatedCart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        size: chosenSize,
        quantity: 1,
      });
    }

    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedCart));
    setCart(updatedCart);
    setToastMessage(`${product.name} (${chosenSize}) added to cart`);
    setTimeout(() => setToastMessage(""), 2500);
  };

  const totalCartItems = cart.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  return (
    <div style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        <h2 style={{ margin: 0 }}>R&amp;R Menswear Shop</h2>
        <button
          type="button"
          onClick={() => navigate("/checkout", { state: { cart } })}
          style={{ padding: "8px 16px", cursor: "pointer" }}
        >
          Go to Cart ({totalCartItems}) / Checkout
        </button>
      </div>

      <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", margin: "16px 0" }}>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            style={{
              padding: "6px 14px",
              cursor: "pointer",
              fontWeight: selectedCategory === cat ? "bold" : "normal",
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {toastMessage && (
        <div
          style={{
            padding: "10px 14px",
            marginBottom: "14px",
            border: "1px solid #222",
            backgroundColor: "#f5f5f5",
          }}
        >
          {toastMessage}
        </div>
      )}

      {loading ? (
        <p style={{ textAlign: "center", padding: "30px" }}>Loading products...</p>
      ) : filteredProducts.length === 0 ? (
        <p style={{ textAlign: "center", padding: "30px" }}>No products found.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
            gap: "20px",
          }}
        >
          {filteredProducts.map((product) => {
            const activeSize =
              selectedSizes[product.id] || (product.sizes && product.sizes[0]) || "M";

            return (
              <div
                key={product.id}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  padding: "14px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "10px",
                }}
              >
                <div>
                  <img
                    src={product.image}
                    alt={product.name}
                    style={{
                      width: "100%",
                      height: "240px",
                      objectFit: "cover",
                      borderRadius: "6px",
                    }}
                  />
                  <h3 style={{ margin: "10px 0 4px" }}>{product.name}</h3>
                  <p style={{ margin: "0 0 6px", color: "#666" }}>{product.category}</p>
                  <p style={{ margin: "0 0 10px", fontWeight: "bold" }}>₹{product.price}</p>

                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => handleSizeSelect(product.id, size)}
                        style={{
                          padding: "4px 10px",
                          cursor: "pointer",
                          fontWeight: activeSize === size ? "bold" : "normal",
                        }}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddToCart(product)}
                  style={{ padding: "10px", cursor: "pointer", fontWeight: "bold" }}
                >
                  Add to Cart
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Shop;