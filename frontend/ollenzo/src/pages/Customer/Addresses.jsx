import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Plus, Trash2, X } from "lucide-react";
import { useCustomerAuth } from "../../context/CustomerAuthContext.jsx";
import api from "../../api/axios.js";
import "../../components/Customer/Customer.css";

export default function CustomerAddresses() {
  const navigate = useNavigate();
  const { customer, checkAuth } = useCustomerAuth();
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ title: "Home", street: "", city: "", phone: "" });

  // Refresh customer data on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post("/customer/auth/addresses", formData);
      setIsAdding(false);
      setFormData({ title: "Home", street: "", city: "", phone: "" });
      checkAuth(); // Refresh to get new addresses
    } catch (err) {
      console.error(err);
      alert("Failed to add address: " + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this address?")) {
      try {
        await api.delete(`/customer/auth/addresses/${id}`);
        checkAuth();
      } catch (err) {
        alert("Failed to delete address");
      }
    }
  };

  if (!customer) return <div style={{ padding: 100, textAlign: "center" }}>Please sign in.</div>;

  return (
    <div style={{ padding: "100px 24px 120px", minHeight: "100vh", background: "var(--bg-light)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "32px" }}>
        <button onClick={() => navigate(-1)} style={{ background: "none", border: "none", cursor: "pointer" }}>
          <ArrowLeft size={24} color="var(--text-dark)" />
        </button>
        <h1 style={{ fontFamily: "Poppins", fontSize: "24px", fontWeight: 700 }}>My Addresses</h1>
      </div>

      {/* Address List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "24px" }}>
        {customer.addresses?.length === 0 ? (
          <p style={{ color: "var(--text-muted)" }}>No addresses saved yet.</p>
        ) : (
          customer.addresses?.map((addr) => (
            <div key={addr._id} style={{ background: "white", padding: "20px", borderRadius: "16px", border: "1px solid var(--border-light)", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ display: "flex", gap: "16px" }}>
                <div style={{ background: "var(--bg-light)", padding: "10px", borderRadius: "50%" }}>
                  <MapPin size={20} color="var(--brand-primary)" />
                </div>
                <div>
                  <h3 style={{ fontWeight: 600, fontSize: "16px" }}>{addr.title}</h3>
                  <p style={{ fontSize: "14px", color: "var(--text-muted)", marginTop: "4px" }}>{addr.street}, {addr.city}</p>
                  <p style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "4px" }}>Phone: {addr.phone}</p>
                </div>
              </div>
              <button onClick={() => handleDelete(addr._id)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <Trash2 size={18} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Add Address Form */}
      {isAdding ? (
        <div style={{ background: "white", padding: "24px", borderRadius: "16px", border: "1px solid var(--border-light)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
            <h3 style={{ fontFamily: "Poppins", fontSize: "18px", fontWeight: 600 }}>Add New Address</h3>
            <button onClick={() => setIsAdding(false)} style={{ background: "none", border: "none" }}><X size={20} /></button>
          </div>
          <form onSubmit={handleAddAddress} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <input type="text" placeholder="Title (e.g. Home, Work)" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required style={{ padding: "12px", borderRadius: "8px", border: "1px solid var(--border-light)" }} />
            <input type="text" placeholder="Street Address" value={formData.street} onChange={e => setFormData({...formData, street: e.target.value})} required style={{ padding: "12px", borderRadius: "8px", border: "1px solid var(--border-light)" }} />
            <input type="text" placeholder="City" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} required style={{ padding: "12px", borderRadius: "8px", border: "1px solid var(--border-light)" }} />
            <input type="text" placeholder="Phone Number" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} required style={{ padding: "12px", borderRadius: "8px", border: "1px solid var(--border-light)" }} />
            <button type="submit" style={{ background: "var(--brand-primary)", color: "white", border: "none", padding: "14px", borderRadius: "8px", fontWeight: 600, marginTop: "8px" }}>Save Address</button>
          </form>
        </div>
      ) : (
        <button onClick={() => setIsAdding(true)} style={{ width: "100%", background: "var(--brand-primary)", color: "white", border: "none", padding: "16px", borderRadius: "16px", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
          <Plus size={20} /> Add New Address
        </button>
      )}
    </div>
  );
}