// Support.jsx
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Phone, Mail, MessageCircle } from "lucide-react";

export default function CustomerSupport() {
  const navigate = useNavigate();
  return (
    <div style={{ padding: "100px 24px", minHeight: "100vh", background: "var(--bg-light)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
        <button onClick={() => navigate(-1)} style={{ background: "none", border: "none" }}><ArrowLeft size={24} /></button>
        <h1 style={{ fontFamily: "Poppins", fontSize: "24px", fontWeight: 700 }}>Help & Support</h1>
      </div>
      
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div style={{ background: "white", padding: "20px", borderRadius: "16px", display: "flex", alignItems: "center", gap: "16px" }}>
          <Phone size={24} color="var(--brand-primary)" />
          <div>
            <h3 style={{ fontWeight: 600 }}>Call Us</h3>
            <p style={{ color: "var(--text-muted)" }}>0300 1234567</p>
          </div>
        </div>
        <div style={{ background: "white", padding: "20px", borderRadius: "16px", display: "flex", alignItems: "center", gap: "16px" }}>
          <Mail size={24} color="var(--brand-primary)" />
          <div>
            <h3 style={{ fontWeight: 600 }}>Email Us</h3>
            <p style={{ color: "var(--text-muted)" }}>support@ollenzo.com</p>
          </div>
        </div>
      </div>
    </div>
  );
}