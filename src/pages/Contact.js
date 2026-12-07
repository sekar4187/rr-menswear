import React, { useRef, useState } from "react";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xoewqzja";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    message: "",
  });
  const [damageImage, setDamageImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "phone") {
      setFormData({ ...formData, phone: value.replace(/\D/g, "").slice(0, 10) });
      return;
    }
    setFormData({ ...formData, [name]: value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setDamageImage(null);
      setPreviewUrl("");
      return;
    }
    setDamageImage(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrorMsg("");
    setStatusMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatusMsg("");
    setErrorMsg("");

    try {
      const hadPhoto = Boolean(damageImage);
      const selectedPhotoName = damageImage?.name || "";

      const payload = {
        _subject: `R&R Menswear Inquiry from ${formData.name.trim()}`,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        message: formData.message.trim(),
        ...(hadPhoto
          ? {
              photoInfo: `Selected photo: ${selectedPhotoName} (binary file attachments are disabled on the free form plan)`,
            }
          : {}),
      };

      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Email send failed");
      }

      setStatusMsg(
        hadPhoto
          ? "Message sent to your email! (Note: Free form plans do not attach image files directly.)"
          : "Thank you! Your message has been sent to your email."
      );
      setFormData({ name: "", phone: "", message: "" });
      setDamageImage(null);
      setPreviewUrl("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      console.error("Contact submit error:", err);
      setErrorMsg("Unable to send message right now. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section style={{ padding: "40px 24px", maxWidth: "600px", margin: "0 auto" }}>
      <h2>Contact R&amp;R Menswear</h2>
      <p>Reach out to us for orders, sizing, or damaged product issues.</p>

      <div style={{ margin: "20px 0", lineHeight: "1.8" }}>
        <p>
          <strong>Location:</strong> Ponnaiyapuram, Paramakudi, Ramanathapuram -
          623707, Tamil Nadu
        </p>
        <p>
          <strong>Phone:</strong> +91 9363666280
        </p>
        <p>
          <strong>Email:</strong> rajasekar03645@gmail.com
        </p>
      </div>

      {statusMsg && (
        <p style={{ color: "green", marginBottom: "12px", fontWeight: 600 }}>
          {statusMsg}
        </p>
      )}

      {errorMsg && (
        <p style={{ color: "#c62828", marginBottom: "12px", fontWeight: 600 }}>
          {errorMsg}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
      >
        <input
          type="text"
          name="name"
          placeholder="Your Name"
          value={formData.name}
          onChange={handleChange}
          required
        />
        <input
          type="tel"
          inputMode="numeric"
          pattern="[0-9]{10}"
          maxLength={10}
          name="phone"
          placeholder="Phone Number"
          value={formData.phone}
          onChange={handleChange}
          required
        />
        <textarea
          name="message"
          rows="4"
          placeholder="Describe your issue or damage details..."
          value={formData.message}
          onChange={handleChange}
          required
        />

        <label style={{ fontSize: "0.9rem" }}>
          Product Damage Photo (Optional):
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            style={{ display: "block", marginTop: "6px" }}
          />
        </label>

        {previewUrl && (
          <div>
            <img
              src={previewUrl}
              alt="Damage preview"
              style={{ maxWidth: "200px", borderRadius: "6px" }}
            />
          </div>
        )}

        <button type="submit" disabled={sending}>
          {sending ? "Sending..." : "Send Message"}
        </button>
      </form>
    </section>
  );
}

export default Contact;