import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CheckCircle2, Clock } from "lucide-react";
import api from "../../api/axios.js";
import { useSocket } from "../../context/SocketContext.jsx";
import "../../components/Customer/Customer.css";

export default function CustomerTrack() {
  const { id } = useParams();
  const navigate = useNavigate();
  const socket = useSocket();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = async () => {
    try {
      const res = await api.get(`/customer/orders/${id}`);
      setOrder(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  // Listen for live updates
  useEffect(() => {
    if (!socket) return;

    socket.on("order:updated", (updatedOrder) => {
      if (updatedOrder._id === id) {
        setOrder(updatedOrder);
      }
    });

    return () => socket.off("order:updated");
  }, [socket, id]);

  if (loading) return <div style={{ padding: 100, textAlign: "center" }}>Loading...</div>;
  if (!order) return <div style={{ padding: 100, textAlign: "center" }}>Order not found.</div>;

  const steps = ["Pending", "Preparing", "Ready", "Completed"];
  const currentStepIndex = steps.indexOf(order.status) !== -1 ? steps.indexOf(order.status) : 0;

  return (
    <div style={{ padding: "100px 24px 120px", minHeight: "100vh", background: "var(--bg-light)" }}>
      <div style={{ textAlign: "center", marginBottom: "40px" }}>
        <h1 style={{ fontFamily: "Poppins", fontSize: "28px", fontWeight: 700, color: "var(--text-dark)", marginBottom: "8px" }}>
          Order #{order.orderNumber}
        </h1>
        <p style={{ color: "var(--text-muted)" }}>Placed on {new Date(order.createdAt).toLocaleString('en-GB')}</p>
      </div>

      <div style={{ background: "white", padding: "24px", borderRadius: "16px", boxShadow: "var(--shadow-sm)", marginBottom: "24px" }}>
        {order.status === "Cancelled" ? (
          <div style={{ textAlign: "center", color: "#991B1B", fontWeight: 600, padding: "20px" }}>
            This order was cancelled.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {steps.map((step, index) => {
              const isActive = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;
              return (
                <div key={step} style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                  <div style={{ 
                    width: 32, height: 32, borderRadius: "50%", 
                    background: isActive ? "var(--brand-primary)" : "var(--bg-light)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: isActive ? "white" : "var(--text-muted)",
                    transition: "all 0.3s"
                  }}>
                    {isActive ? <CheckCircle2 size={18} /> : <Clock size={18} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ 
                      fontFamily: "Poppins", fontWeight: isCurrent ? 700 : 500, 
                      color: isActive ? "var(--text-dark)" : "var(--text-muted)",
                      transition: "all 0.3s"
                    }}>
                      {step}
                    </p>
                  </div>
                  {isCurrent && (
                    <span style={{ fontSize: "12px", color: "var(--brand-primary)", fontWeight: 600 }}>
                      Live
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div style={{ background: "white", padding: "24px", borderRadius: "16px", boxShadow: "var(--shadow-sm)" }}>
        <h3 style={{ fontFamily: "Poppins", fontSize: "18px", fontWeight: 600, marginBottom: "16px" }}>Order Details</h3>
        {order.items.map((item, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "14px" }}>
            <span>{item.quantity}x {item.name}</span>
            <span style={{ color: "var(--text-muted)" }}>Rs. {item.price * item.quantity}</span>
          </div>
        ))}
        <div style={{ borderTop: "1px solid var(--border-light)", marginTop: "16px", paddingTop: "16px", display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "16px" }}>
          <span>Total</span>
          <span style={{ color: "var(--brand-primary)" }}>Rs. {order.total.toLocaleString()}</span>
        </div>
      </div>

      <button 
        onClick={() => navigate("/order/home")}
        style={{ width: "100%", marginTop: "32px", background: "var(--brand-primary)", color: "white", border: "none", padding: "16px", borderRadius: "30px", fontWeight: 600, cursor: "pointer" }}
      >
        Back to Home
      </button>
    </div>
  );
}