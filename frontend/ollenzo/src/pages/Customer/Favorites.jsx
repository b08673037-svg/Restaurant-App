// Favorites.jsx
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Heart } from "lucide-react";

export default function CustomerFavorites() {
  const navigate = useNavigate();
  return (
    <div style={{ padding: "100px 24px", minHeight: "100vh", background: "var(--bg-light)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
        <button onClick={() => navigate(-1)} style={{ background: "none", border: "none" }}><ArrowLeft size={24} /></button>
        <h1 style={{ fontFamily: "Poppins", fontSize: "24px", fontWeight: 700 }}>Favorites</h1>
      </div>
      <div style={{ textAlign: "center", marginTop: "60px", color: "var(--text-muted)" }}>
        <Heart size={64} style={{ opacity: 0.2, margin: "0 auto 16px" }} />
        <p>No favorites yet. Add some delicious dishes!</p>
      </div>
    </div>
  );
}