import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar";
import Blueshirt from "../assets/shirt.jpg";

const PRODUCTS_STORAGE_KEY = "rr_menswear_products";

const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: "Classic Black Tee",
    category: "T-Shirts",
    price: 699,
    sizes: ["S", "M", "L", "XL"],
    image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600",
  },
  {
    id: 2,
    name: "Indigo Slim Denim",
    category: "Jeans",
    price: 1599,
    sizes: ["30", "32", "34", "36"],
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600",
  },
  {
    id: 3,
    name: "Minimal Utility Jacket",
    category: "Jackets",
    price: 2299,
    sizes: ["M", "L", "XL"],
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600",
  },
  {
    id: 4,
    name: "Navy Blue Shirt ",
    category: "Shirts",
    price: 1299,
    sizes: ["S", "M", "L", "XL"],
    image: Blueshirt,
  },
  {
    id: 5,
    name: "Navy Blue Shirt ",
    category: "Shirts",
    price: 1299,
    sizes: ["S", "M", "L", "XL"],
    image: Blueshirt,
  },
  {
    id: 6,
    name: "Navy Blue Shirt ",
    category: "Shirts",
    price: 1299,
    sizes: ["S", "M", "L", "XL"],
    image: Blueshirt,
  },
  
];

function loadProductsFromStorage() {
  try {
    const saved = JSON.parse(localStorage.getItem(PRODUCTS_STORAGE_KEY) || "null");
    if (Array.isArray(saved) && saved.length > 0) {
      return saved;
    }
  } catch {
    // Fallback to default products
  }
  return DEFAULT_PRODUCTS;
}

function Shop() {
  const navigate = useNavigate();
  const [products, setProducts] = useState(() => loadProductsFromStorage());
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "Shirts",
    price: "",
    sizesText: "S, M, L, XL",
    image: "",
  });

  const [category, setCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSizes, setSelectedSizes] = useState({});
  const [cart, setCart] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage quota errors
    }
  }, [products]);

  const categories = ["All", "Shirts", "T-Shirts", "Jeans", "Jackets"];
  const normalizedQuery = searchTerm.trim().toLowerCase();

  const visibleItems = products.filter((item) => {
    const matchesCategory = category === "All" || item.category === category;
    const matchesSearch =
      !normalizedQuery ||
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery) ||
      String(item.price).includes(normalizedQuery);

    return matchesCategory && matchesSearch;
  });

  const pickSize = (id, size) => {
    setSelectedSizes({ ...selectedSizes, [id]: size });
  };

  const handleAdd = (product) => {
    const chosenSize = selectedSizes[product.id] || product.sizes[0];
    const existingIndex = cart.findIndex(
      (item) => item.id === product.id && item.chosenSize === chosenSize
    );

    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].qty += 1;
      setCart(updated);
    } else {
      setCart([...cart, { ...product, chosenSize, qty: 1 }]);
    }
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    const numericPrice = Number(newProduct.price);
    if (!newProduct.name.trim() || !numericPrice || numericPrice <= 0) {
      alert("Product name and valid price enter pannunga.");
      return;
    }

    const parsedSizes = newProduct.sizesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const created = {
      id: Date.now(),
      name: newProduct.name.trim(),
      category: newProduct.category,
      price: numericPrice,
      sizes: parsedSizes.length > 0 ? parsedSizes : ["S", "M", "L", "XL"],
      image: newProduct.image.trim() || Blueshirt,
    };

    setProducts((prev) => [created, ...prev]);
    setNewProduct({
      name: "",
      category: "Shirts",
      price: "",
      sizesText: "S, M, L, XL",
      image: "",
    });
    setShowAddForm(false);
  };

  const handleResetCatalog = () => {
    localStorage.removeItem(PRODUCTS_STORAGE_KEY);
    setProducts(DEFAULT_PRODUCTS);
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleGoToCheckout = () => {
    if (cart.length === 0) {
      alert("Please add at least one item to your bag first.");
      return;
    }
    navigate("/checkout", { state: { cart } });
  };

  return (
    <section className="shop-page">
      <div className="shop-top">
        <div>
          <h2>R&amp;R Shop</h2>
          <p>Search or filter by category, pick your size, add to bag, and pay online.</p>
        </div>

        <div className="bag-actions">
          <button
            type="button"
            className="cat-pill"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            {showAddForm ? "Close Form" : "+ Add Product"}
          </button>

          <button
            type="button"
            className="cat-pill"
            onClick={handleResetCatalog}
          >
            Reset Default Items
          </button>

          <div className="bag-summary">
            Bag: <strong>{cart.reduce((s, i) => s + i.qty, 0)}</strong> items |{" "}
            <strong>₹{total}</strong>
          </div>
          <button className="checkout-open-btn" onClick={handleGoToCheckout}>
            Buy / Pay Now
          </button>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreateProduct}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "10px",
            marginBottom: "20px",
            padding: "16px",
            border: "1px solid #ddd",
            borderRadius: "8px",
          }}
        >
          <input
            type="text"
            placeholder="Product Name (e.g. Olive Linen Shirt)"
            value={newProduct.name}
            onChange={(e) =>
              setNewProduct((prev) => ({ ...prev, name: e.target.value }))
            }
            required
          />
          <select
            value={newProduct.category}
            onChange={(e) =>
              setNewProduct((prev) => ({ ...prev, category: e.target.value }))
            }
          >
            <option value="Shirts">Shirts</option>
            <option value="T-Shirts">T-Shirts</option>
            <option value="Jeans">Jeans</option>
            <option value="Jackets">Jackets</option>
          </select>
          <input
            type="number"
            placeholder="Price (₹)"
            value={newProduct.price}
            onChange={(e) =>
              setNewProduct((prev) => ({ ...prev, price: e.target.value }))
            }
            required
          />
          <input
            type="text"
            placeholder="Sizes (e.g. S, M, L, XL)"
            value={newProduct.sizesText}
            onChange={(e) =>
              setNewProduct((prev) => ({ ...prev, sizesText: e.target.value }))
            }
          />
          <input
            type="text"
            placeholder="Image URL (optional)"
            value={newProduct.image}
            onChange={(e) =>
              setNewProduct((prev) => ({ ...prev, image: e.target.value }))
            }
          />
          <button type="submit" className="add-bag-btn">
            Save Product
          </button>
        </form>
      )}

      <SearchBar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        placeholder="Search shirt, tee, denim, jacket..."
      />

      <div className="category-bar">
        {categories.map((cat) => (
          <button
            key={cat}
            className={category === cat ? "cat-pill active" : "cat-pill"}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {visibleItems.length === 0 ? (
        <div className="no-products-box">
          <p>No product found matching your search or category.</p>
          <button
            type="button"
            className="cat-pill"
            onClick={() => {
              setSearchTerm("");
              setCategory("All");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="shop-grid">
          {visibleItems.map((product) => {
            const activeSize = selectedSizes[product.id] || product.sizes[0];
            return (
              <div className="shop-card" key={product.id}>
                <img src={product.image} alt={product.name} />
                <div className="shop-card-body">
                  <span className="item-cat">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p className="item-price">₹{product.price}</p>

                  <div className="size-options">
                    {product.sizes.map((sz) => (
                      <button
                        key={sz}
                        className={activeSize === sz ? "size-chip active" : "size-chip"}
                        onClick={() => pickSize(product.id, sz)}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>

                  <button className="add-bag-btn" onClick={() => handleAdd(product)}>
                    Add to Bag
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Shop;