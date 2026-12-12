import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, CheckCircle, XCircle } from "lucide-react";
import { useCustomerAuth } from "../../context/CustomerAuthContext.jsx";
import api from "../../api/axios.js";
import "../../components/Customer/Customer.css";

export default function CustomerOrders() {
  const navigate = useNavigate();
  const { customer } = useCustomerAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        if (customer) {
          // Fetch from backend for logged-in customers
          const res = await api.get("/customer/orders/history");
          setOrders(res.data.data);
        } else {
          // Fetch from localStorage for guests
          const guestOrderIds = JSON.parse(localStorage.getItem("guestOrders") || "[]");
          
          if (guestOrderIds.length > 0) {
            // Fetch each order by ID
            const orderPromises = guestOrderIds.map(id => 
              api.get(`/customer/orders/${id}`).catch(() => null) // Ignore errors for missing orders
            );
            const results = await Promise.all(orderPromises);
            const validOrders = results.filter(r => r && r.data).map(r => r.data.data);
            setOrders(validOrders);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [customer]);

  const getStatusStyle = (status) => {
    switch (status) {
      case "Completed": return { color: "#166534", bg: "#DCFCE7", icon: <CheckCircle size={16} /> };
      case "Cancelled": return { color: "#991B1B", bg: "#FEE2E2", icon: <XCircle size={16} /> };
      default: return { color: "#92400E", bg: "#FEF3C7", icon: <Clock size={16} /> };
    }
  };

  if (loading) return <div style={{ padding: 100, textAlign: "center" }}>Loading...</div>;

  return (
    <div style={{ padding: "100px 24px 120px", minHeight: "100vh", background: "var(--bg-light)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "32px" }}>
        <button onClick={() => navigate(-1)} style={{ background: "none", border: "none", cursor: "pointer" }}>
          <ArrowLeft size={24} color="var(--text-dark)" />
        </button>
        <h1 style={{ fontFamily: "Poppins", fontSize: "24px", fontWeight: 700, color: "var(--text-dark)" }}>
          My Orders
        </h1>
      </div>

      {orders.length === 0 ? (
        <div style={{ textAlign: "center", marginTop: "60px" }}>
          <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>You haven't placed any orders yet.</p>
          <button 
            onClick={() => navigate("/order/menu")}
            style={{ background: "var(--brand-primary)", color: "white", border: "none", padding: "14px 28px", borderRadius: "30px", fontWeight: 600, cursor: "pointer" }}
          >
            Start Ordering
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {orders.map((order) => {
            const status = getStatusStyle(order.status);
            return (
              <div 
                key={order._id} 
                onClick={() => navigate(`/order/track/${order._id}`)}
                style={{ 
                  background: "white", padding: "20px", borderRadius: "16px", 
                  border: "1px solid var(--border-light)", boxShadow: "var(--shadow-sm)",
                  cursor: "pointer"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                  <div>
                    <p style={{ fontFamily: "Poppins", fontWeight: 700, fontSize: "16px", color: "var(--text-dark)" }}>
                      {order.orderNumber}
                    </p>
                    <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                      {new Date(order.createdAt).toLocaleDateString('en-GB')} • {order.orderType}
                    </p>
                  </div>
                  <span style={{ 
                    display: "flex", alignItems: "center", gap: "4px",
                    background: status.bg, color: status.color, 
                    padding: "4px 12px", borderRadius: "20px", 
                    fontSize: "12px", fontWeight: 600
                  }}>
                    {status.icon} {order.status}
                  </span>
                </div>
                <div style={{ borderTop: "1px dashed var(--border-light)", paddingTop: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <p style={{ fontSize: "14px", color: "var(--text-muted)" }}>
                    {order.items.length} item{order.items.length > 1 ? 's' : ''}
                  </p>
                  <p style={{ fontWeight: 700, fontSize: "16px", color: "var(--brand-primary)" }}>
                    Rs. {order.total.toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}