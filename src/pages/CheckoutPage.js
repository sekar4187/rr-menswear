import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CheckoutForm from "../components/CheckoutForm";

const CART_STORAGE_KEY = "rr_menswear_cart";

function normalizeCartList(rawList) {
  if (!Array.isArray(rawList)) return [];
  return rawList.map((item) => {
    const qty = Math.max(1, Number(item.qty ?? item.quantity ?? 1) || 1);
    const price = Math.max(0, Number(item.price) || 0);
    return {
      ...item,
      chosenSize: item.chosenSize || item.size || "M",
      qty,
      price,
    };
  });
}

function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [cart, setCart] = useState(() => {
    if (Array.isArray(location.state?.cart) && location.state.cart.length > 0) {
      return normalizeCartList(location.state.cart);
    }
    try {
      const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
      return normalizeCartList(saved);
    } catch {
      return [];
    }
  });

  const [orderPlaced, setOrderPlaced] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const updateQty = (index, delta) => {
    setCart((prev) => {
      const updated = [...prev];
      const currentItem = updated[index];
      if (!currentItem) return prev;
      const nextQty = (Number(currentItem.qty) || 1) + delta;
      if (nextQty <= 0) {
        updated.splice(index, 1);
      } else {
        updated[index] = { ...currentItem, qty: nextQty };
      }
      return updated;
    });
  };

  const removeItem = (index) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  };

  const total = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1),
    0
  );

  const handleCompleteOrder = async (orderInfo) => {
    const itemsListText = cart
      .map((item) => {
        const sizeLabel = item.chosenSize || item.size || "M";
        const qtyVal = Number(item.qty) || 1;
        const priceVal = Number(item.price) || 0;
        return `${item.name} (Size: ${sizeLabel}) x${qtyVal} - ₹${priceVal * qtyVal}`;
      })
      .join("\n");

    const ownerAddress =
      "Ponnaiyapuram, Paramakudi, Ramanathapuram - 623707, Tamil Nadu";

    const FORMSPREE_ENDPOINT = "https://formspree.io/f/xoewqzja";
    if (!FORMSPREE_ENDPOINT.includes("YOUR_FORM_ID")) {
      try {
        await fetch(FORMSPREE_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            subject: `New R&R Menswear Order - ${orderInfo.id}`,
            paymentId: orderInfo.id,
            customerName: orderInfo.name,
            phone: orderInfo.phone,
            deliveryAddress: orderInfo.address,
            storeLocation: ownerAddress,
            totalAmount: `₹${orderInfo.amount}`,
            paymentMethod: orderInfo.method,
            orderedItems: itemsListText,
          }),
        });
      } catch (err) {
        console.error("Order email notification failed:", err);
      }
    }

    const OWNER_WHATSAPP = "919363666280";
    const waText = encodeURIComponent(
      `*New R&R Menswear Order Paid*\n` +
        `Payment ID: ${orderInfo.id}\n` +
        `Customer: ${orderInfo.name}\n` +
        `Phone: ${orderInfo.phone}\n` +
        `Delivery Address: ${orderInfo.address}\n` +
        `Store/Dispatch Hub: ${ownerAddress}\n\n` +
        `*Items:*\n${itemsListText}\n\n` +
        `*Total Paid: ₹${orderInfo.amount}*`
    );

    setOrderPlaced(orderInfo);
    setCart([]);

    window.open(`https://wa.me/${OWNER_WHATSAPP}?text=${waText}`, "_blank");
  };

  return (
    <section className="shop-page">
      <div className="shop-top">
        <div>
          <h2>Your Bag &amp; Online Payment</h2>
          <p>Review your dress photo, enter separate address details, and pay online.</p>
        </div>
        <button className="checkout-open-btn" onClick={() => navigate("/shop")}>
          ← Back to Shop
        </button>
      </div>

      {orderPlaced && (
        <div className="order-success-box">
          <h3>Payment Successful!</h3>
          <p>
            Order ID: <strong>{orderPlaced.id}</strong> | Paid{" "}
            <strong>₹{orderPlaced.amount}</strong> via{" "}
            <strong>{orderPlaced.method}</strong>.
          </p>
          <p>
            <strong>Delivery Address:</strong> {orderPlaced.address}
          </p>
        </div>
      )}

      {!orderPlaced && cart.length === 0 ? (
        <div className="no-products-box">
          <p>Your bag is empty.</p>
          <button className="cat-pill" onClick={() => navigate("/shop")}>
            Go to Shop
          </button>
        </div>
      ) : (
        cart.length > 0 && (
          <div className="checkout-panel">
            <div className="checkout-bag-list">
              {cart.map((item, index) => {
                const sizeLabel = item.chosenSize || item.size || "M";
                const qtyVal = Number(item.qty) || 1;
                const priceVal = Number(item.price) || 0;

                return (
                  <div
                    className="checkout-bag-item"
                    key={`${item.id}-${sizeLabel}-${index}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "14px",
                      marginBottom: "14px",
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{
                        width: "76px",
                        height: "92px",
                        objectFit: "cover",
                        borderRadius: "8px",
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: 0 }}>{item.name}</h4>
                      <p style={{ margin: "4px 0" }}>
                        Size: <strong>{sizeLabel}</strong> | ₹{priceVal} each
                      </p>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <button type="button" onClick={() => updateQty(index, -1)}>
                          -
                        </button>
                        <span>{qtyVal}</span>
                        <button type="button" onClick={() => updateQty(index, 1)}>
                          +
                        </button>
                        <button type="button" onClick={() => removeItem(index)}>
                          Remove
                        </button>
                        <strong style={{ marginLeft: "auto" }}>
                          ₹{priceVal * qtyVal}
                        </strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <CheckoutForm total={total} onCompleteOrder={handleCompleteOrder} />
          </div>
        )
      )}
    </section>
  );
}

export default CheckoutPage;