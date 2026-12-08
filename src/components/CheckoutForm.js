import React, { useState } from "react";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function CheckoutForm({ total, onCompleteOrder }) {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [doorNo, setDoorNo] = useState("");
  const [street, setStreet] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("Tamil Nadu");
  const [pincode, setPincode] = useState("");
  const [paying, setPaying] = useState(false);

  const handleRazorpayPay = async (e) => {
    e.preventDefault();
    if (total <= 0) return;

    if (
      !customerName.trim() ||
      !/^\d{10}$/.test(phone.trim()) ||
      !doorNo.trim() ||
      !street.trim() ||
      !city.trim() ||
      !stateName.trim() ||
      !/^\d{6}$/.test(pincode.trim())
    ) {
      alert(
        "Please enter Full Name, 10-digit Mobile Number, Door No, Street, City, State, and 6-digit Pincode."
      );
      return;
    }

    const formattedAddress =
      `Door No: ${doorNo.trim()}, ${street.trim()}` +
      `${landmark.trim() ? `, Landmark: ${landmark.trim()}` : ""}, ` +
      `${city.trim()}, ${stateName.trim()} - ${pincode.trim()}`;

    const razorpayKey = process.env.REACT_APP_RAZORPAY_KEY_ID;
    if (!razorpayKey) {
      alert(
        "REACT_APP_RAZORPAY_KEY_ID is missing in .env. Restart npm start after saving .env."
      );
      return;
    }

    setPaying(true);
    const scriptReady = await loadRazorpayScript();

    if (!scriptReady || !window.Razorpay) {
      setPaying(false);
      alert("Razorpay SDK could not load. Please check your internet connection.");
      return;
    }

    const options = {
      key: razorpayKey,
      amount: Math.round(Number(total) * 100),
      currency: "INR",
      name: "R&R Menswear",
      description: "Menswear Online Delivery Order",
      prefill: {
        name: customerName.trim(),
        contact: phone.trim(),
      },
      notes: {
        address: formattedAddress,
      },
      theme: {
        color: "#111111",
      },
      handler: function (response) {
        setPaying(false);
        onCompleteOrder({
          id: response.razorpay_payment_id,
          amount: total,
          method: "Razorpay",
          name: customerName.trim(),
          phone: phone.trim(),
          address: formattedAddress,
        });
        setCustomerName("");
        setPhone("");
        setDoorNo("");
        setStreet("");
        setLandmark("");
        setCity("");
        setStateName("Tamil Nadu");
        setPincode("");
      },
      modal: {
        ondismiss: function () {
          setPaying(false);
        },
      },
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function (err) {
        setPaying(false);
        alert(err?.error?.description || "Payment failed. Please try again.");
      });
      rzp.open();
    } catch (err) {
      console.error("Razorpay open error:", err);
      setPaying(false);
      alert("Unable to open Razorpay checkout right now. Please try again.");
    }
  };

  return (
    <form onSubmit={handleRazorpayPay} className="payment-form">
      <input
        type="text"
        placeholder="Full Name"
        value={customerName}
        onChange={(e) => setCustomerName(e.target.value)}
        required
      />

      <input
        type="tel"
        inputMode="numeric"
        pattern="[0-9]{10}"
        maxLength={10}
        placeholder="10-digit Mobile Number"
        value={phone}
        onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
        required
      />

      <div className="address-fields-grid">
        <input
          type="text"
          placeholder="Door No"
          value={doorNo}
          onChange={(e) => setDoorNo(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Street / Area"
          value={street}
          onChange={(e) => setStreet(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Landmark (Optional)"
          value={landmark}
          onChange={(e) => setLandmark(e.target.value)}
        />

        <input
          type="text"
          placeholder="City / Town"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="State"
          value={stateName}
          onChange={(e) => setStateName(e.target.value)}
          required
        />

        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]{6}"
          maxLength={6}
          placeholder="Pincode"
          value={pincode}
          onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          required
        />
      </div>

      <button type="submit" className="pay-now-btn" disabled={paying}>
        {paying ? "Opening Razorpay..." : `Pay ₹${total} with Razorpay`}
      </button>
    </form>
  );
}

export default CheckoutForm;