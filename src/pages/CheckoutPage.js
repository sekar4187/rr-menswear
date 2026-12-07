import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CheckoutForm from "../components/CheckoutForm";

function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [cart, setCart] = useState(location.state?.cart || []);
  const [orderPlaced, setOrderPlaced] = useState(null);

  const updateQty = (index, delta) => {
    const updated = [...cart];
    const nextQty = updated[index].qty + delta;
    if (nextQty <= 0) {
      updated.splice(index, 1);
    } else {
      updated[index].qty = nextQty;
    }
    setCart(updated);
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleCompleteOrder = async (orderInfo) => {
    const itemsListText = cart
      .map(
        (item) =>
          `${item.name} (Size: ${item.chosenSize}) x${item.qty} - ₹${
            item.price * item.qty
          }`
      )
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
              {cart.map((item, index) => (
                <div
                  className="checkout-bag-item"
                  key={`${item.id}-${item.chosenSize}-${index}`}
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
                      Size: <strong>{item.chosenSize}</strong> | ₹{item.price} each
                    </p>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <button type="button" onClick={() => updateQty(index, -1)}>
                        -
                      </button>
                      <span>{item.qty}</span>
                      <button type="button" onClick={() => updateQty(index, 1)}>
                        +
                      </button>
                      <strong style={{ marginLeft: "auto" }}>
                        ₹{item.price * item.qty}
                      </strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <CheckoutForm total={total} onCompleteOrder={handleCompleteOrder} />
          </div>
        )
      )}
    </section>
  );
}

export default CheckoutPage;