import { Calendar, Plus, Utensils } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom"; // <-- Import

export default function WelcomeHeader() {
  const { user } = useAuth();
  const navigate = useNavigate(); // <-- Initialize
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="welcome-header">
      <div>
        <h1 className="welcome-title">Welcome back, {user?.name?.split(' ')[0] || "Owner"}!</h1>
        <p className="welcome-desc">Here's what's happening at your restaurant today.</p>
        <div className="welcome-meta">
          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}><Calendar size={16} /> {today}</span>
          <span className="status-badge"><div className="status-dot"></div> Open</span>
        </div>
      </div>
      <div className="welcome-actions">
        <button 
          className="btn-secondary" 
          onClick={() => navigate("/pos")} // <-- Navigate to POS
        >
          <Plus size={16} /> Create Order
        </button>
        <button 
          className="btn-primary" 
          onClick={() => navigate("/menu")} // <-- Navigate to Menu
        >
          <Utensils size={16} /> Add Product
        </button>
      </div>
    </div>
  );
}