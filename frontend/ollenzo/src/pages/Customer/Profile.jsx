import { useNavigate } from "react-router-dom";
import { useCustomerAuth } from "../../context/CustomerAuthContext.jsx";
import { User, LogOut, ShoppingBag, MapPin, ChevronRight, HelpCircle } from "lucide-react";
import "../../components/Customer/Customer.css";

export default function CustomerProfile() {
  const { customer, logout } = useCustomerAuth();
  const navigate = useNavigate();

  // --- GUEST STATE (Not Logged In) ---
  if (!customer) {
    return (
      <div style={{ padding: "100px 24px 120px", textAlign: "center", minHeight: "100vh", background: "var(--bg-light)" }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--brand-primary)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
          <User size={40} />
        </div>
        <h1 style={{ fontFamily: "Poppins", fontSize: "24px", fontWeight: 700, color: "var(--text-dark)", marginBottom: "8px" }}>
          Welcome to OLLENZO
        </h1>
        <p style={{ color: "var(--text-muted)", marginBottom: "32px", lineHeight: 1.5 }}>
          Sign in to view your orders and manage your profile.
        </p>
        
        <button 
          onClick={() => navigate("/order/login")}
          style={{ 
            background: "var(--brand-primary)", color: "white", border: "none", 
            padding: "16px", borderRadius: "30px", fontWeight: 600, 
            fontSize: "16px", width: "100%", cursor: "pointer", marginBottom: "16px",
            boxShadow: "var(--shadow-sm)"
          }}
        >
          Sign In
        </button>
        
        <button 
          onClick={() => navigate("/order/register")}
          style={{ 
            background: "transparent", color: "var(--brand-primary)", border: "1px solid var(--brand-primary)", 
            padding: "16px", borderRadius: "30px", fontWeight: 600, 
            fontSize: "16px", width: "100%", cursor: "pointer"
          }}
        >
          Create Account
        </button>
      </div>
    );
  }

  // --- LOGGED IN STATE ---
  const handleLogout = async () => {
    await logout();
    navigate("/order/home");
  };

  return (
    <div style={{ padding: "100px 24px 120px", minHeight: "100vh", background: "var(--bg-light)" }}>
      
      {/* Profile Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "32px" }}>
        <div style={{ 
          width: 80, height: 80, borderRadius: "50%", 
          background: "var(--brand-primary)", color: "white", 
          display: "flex", alignItems: "center", justifyContent: "center", 
          fontSize: "32px", fontWeight: 700, fontFamily: "Poppins",
          boxShadow: "var(--shadow-sm)"
        }}>
          {customer.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 style={{ fontFamily: "Poppins", fontSize: "24px", fontWeight: 700, color: "var(--text-dark)", marginBottom: "4px" }}>
            {customer.name}
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
            {customer.phone} {customer.email && `• ${customer.email}`}
          </p>
        </div>
      </div>

      {/* Menu List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        
        {/* Orders */}
        <button 
          onClick={() => navigate("/order/orders")} 
          style={{ 
            display: "flex", alignItems: "center", justifyContent: "space-between", 
            padding: "20px", background: "white", border: "1px solid var(--border-light)", 
            borderRadius: "16px", cursor: "pointer", boxShadow: "var(--shadow-sm)"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ background: "var(--bg-light)", padding: "10px", borderRadius: "50%" }}>
              <ShoppingBag size={20} color="var(--brand-primary)" />
            </div>
            <div style={{ textAlign: "left" }}>
              <h3 style={{ fontSize: "16px", fontWeight: 600, color: "var(--text-dark)" }}>My Orders</h3>
              <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>View active and past orders</p>
            </div>
          </div>
          <ChevronRight size={20} color="var(--text-muted)" />
        </button>

        {/* Addresses */}
        <button 
          onClick={() => navigate("/order/addresses")} 
          style={{ 
            display: "flex", alignItems: "center", justifyContent: "space-between", 
            padding: "20px", background: "white", border: "1px solid var(--border-light)", 
            borderRadius: "16px", cursor: "pointer", boxShadow: "var(--shadow-sm)"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ background: "var(--bg-light)", padding: "10px", borderRadius: "50%" }}>
              <MapPin size={20} color="var(--brand-primary)" />
            </div>
            <div style={{ textAlign: "left" }}>
              <h3 style={{ fontSize: "16px", fontWeight: 600, color: "var(--text-dark)" }}>Saved Addresses</h3>
              <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>Manage delivery locations</p>
            </div>
          </div>
          <ChevronRight size={20} color="var(--text-muted)" />
        </button>

        {/* Support */}
        <button 
          onClick={() => navigate("/order/support")} 
          style={{ 
            display: "flex", alignItems: "center", justifyContent: "space-between", 
            padding: "20px", background: "white", border: "1px solid var(--border-light)", 
            borderRadius: "16px", cursor: "pointer", boxShadow: "var(--shadow-sm)"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ background: "var(--bg-light)", padding: "10px", borderRadius: "50%" }}>
              <HelpCircle size={20} color="var(--brand-primary)" />
            </div>
            <div style={{ textAlign: "left" }}>
              <h3 style={{ fontSize: "16px", fontWeight: 600, color: "var(--text-dark)" }}>Help & Support</h3>
              <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>Contact restaurant</p>
            </div>
          </div>
          <ChevronRight size={20} color="var(--text-muted)" />
        </button>
      </div>

      {/* Sign Out Button */}
      <button 
        onClick={handleLogout} 
        style={{ 
          display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
          padding: "20px", background: "transparent", 
          color: "var(--brand-primary)", border: "1px solid var(--brand-primary)", 
          borderRadius: "16px", cursor: "pointer", marginTop: "32px", 
          fontWeight: 600, width: "100%"
        }}
      >
        <LogOut size={20} /> Sign Out
      </button>

    </div>
  );
}