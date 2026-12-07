import React from "react";

function CartPanel({ cart, updateQty }) {
  return (
    <div className="cart-panel">
      <h4>Your Bag</h4>

      {cart.length === 0 ? (
        <p className="empty-bag-msg">Unga bag empty-ah irukku. Dress add pannunga.</p>
      ) : (
        <div className="bag-items-list">
          {cart.map((item, idx) => (
            <div className="bag-row" key={`${item.id}-${item.chosenSize}`}>
              <div>
                <strong>{item.name}</strong>{" "}
                <span>
                  (Size: {item.chosenSize}) — ₹{item.price * item.qty}
                </span>
              </div>

              <div className="qty-controls">
                <button type="button" onClick={() => updateQty(idx, -1)}>
                  -
                </button>
                <span>{item.qty}</span>
                <button type="button" onClick={() => updateQty(idx, 1)}>
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CartPanel;