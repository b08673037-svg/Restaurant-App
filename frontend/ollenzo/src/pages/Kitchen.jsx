import { useState, useEffect } from "react";
import api from "../api/axios.js";
import "../components/Kitchen/Kitchen.css";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, CreditCard } from "lucide-react";
import { useSocket } from "../context/SocketContext.jsx";

export default function Kitchen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [time, setTime] = useState(new Date());
  const navigate = useNavigate();
  const socket = useSocket();

  const fetchOrders = async () => {
    try {
      const res = await api.get("/kitchen/orders");
      setOrders(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on("order:new", fetchOrders);
    socket.on("order:updated", fetchOrders);
    return () => {
      socket.off("order:new", fetchOrders);
      socket.off("order:updated", fetchOrders);
    };
  }, [socket]);

  const handleStatusChange = async (orderId, action) => {
    try {
      await api.patch(`/kitchen/orders/${orderId}/${action}`);
      fetchOrders();
    } catch (err) {
      alert("Failed to update order: " + err.message);
    }
  };

  const handlePayment = async (orderId) => {
    try {
      await api.patch(`/pos/orders/${orderId}/pay`);
      fetchOrders();
    } catch (err) {
      alert("Failed to mark as paid: " + err.message);
    }
  };

  const pendingOrders = orders.filter(o => o.status === "Pending");
  const preparingOrders = orders.filter(o => o.status === "Preparing");
  const readyOrders = orders.filter(o => o.status === "Ready");

  if (loading) return <div style={{ color: "white", padding: 40 }}>Loading Kitchen...</div>;

  return (
    <div className="kitchen-container">
      <div className="kds-header">
        <div className="kds-header-left">
          <button className="kds-back-btn" onClick={() => navigate("/")}>
            <ArrowLeft size={16} /> Back
          </button>
          <h1 className="kds-logo">OLLENZO KDS</h1>
        </div>
        
        <div className="kds-stats">
          <div className="kds-stat-item">
            <span className="kds-stat-value" style={{ color: "#FBBF24" }}>{pendingOrders.length}</span>
            <span className="kds-stat-label">New</span>
          </div>
          <div className="kds-stat-item">
            <span className="kds-stat-value" style={{ color: "#60A5FA" }}>{preparingOrders.length}</span>
            <span className="kds-stat-label">Preparing</span>
          </div>
          <div className="kds-stat-item">
            <span className="kds-stat-value" style={{ color: "#34D399" }}>{readyOrders.length}</span>
            <span className="kds-stat-label">Ready</span>
          </div>
          <div className="kds-clock">
            <Clock size={16} />
            <span>{time.toLocaleTimeString('en-GB')}</span>
          </div>
        </div>
      </div>

      <div className="kds-board">
        {/* Pending Column */}
        <div className="kds-column col-pending">
          <div className="kds-column-header">
            <span>New Orders</span>
            <span>{pendingOrders.length}</span>
          </div>
          <div className="kds-column-body">
            {pendingOrders.length === 0 && <p className="kds-empty">No new orders</p>}
            {pendingOrders.map(order => (
              <OrderTicket key={order._id} order={order} onAction={handleStatusChange} onPay={handlePayment} />
            ))}
          </div>
        </div>

        {/* Preparing Column */}
        <div className="kds-column col-preparing">
          <div className="kds-column-header">
            <span>Preparing</span>
            <span>{preparingOrders.length}</span>
          </div>
          <div className="kds-column-body">
            {preparingOrders.length === 0 && <p className="kds-empty">No orders in preparation</p>}
            {preparingOrders.map(order => (
              <OrderTicket key={order._id} order={order} onAction={handleStatusChange} onPay={handlePayment} />
            ))}
          </div>
        </div>

        {/* Ready Column */}
        <div className="kds-column col-ready">
          <div className="kds-column-header">
            <span>Ready</span>
            <span>{readyOrders.length}</span>
          </div>
          <div className="kds-column-body">
            {readyOrders.length === 0 && <p className="kds-empty">No orders ready</p>}
            {readyOrders.map(order => (
              <OrderTicket key={order._id} order={order} onAction={handleStatusChange} onPay={handlePayment} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function OrderTicket({ order, onAction, onPay }) {
  return (
    <div className="kds-ticket">
      <div className="kds-ticket-header">
        <div>
          <div className="kds-order-num">{order.orderNumber}</div>
          <div className="kds-order-meta">
            {order.customerName} • {new Date(order.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
        <div>
          {order.orderType === "Dine-in" ? (
            <span className="kds-order-type type-dine-in">Table {order.tableNumber}</span>
          ) : (
            <span className="kds-order-type type-takeaway">{order.orderType}</span>
          )}
        </div>
      </div>

      <div className="kds-items">
        {order.items.map((item, idx) => (
          <div key={idx}>
            <div className="kds-item">
              <span className="kds-item-qty">{item.quantity}x</span>
              <span className="kds-item-name">{item.name}</span>
            </div>
            {item.notes && <div className="kds-item-notes">* {item.notes}</div>}
          </div>
        ))}
      </div>

      <div className="kds-actions">
        {order.status === "Pending" && (
          <button className="kds-btn btn-start" onClick={() => onAction(order._id, "start")}>
            Start Preparing
          </button>
        )}
        {order.status === "Preparing" && (
          <button className="kds-btn btn-ready" onClick={() => onAction(order._id, "ready")}>
            Mark Ready
          </button>
        )}
        {order.status === "Ready" && (
          <button className="kds-btn btn-complete" onClick={() => onAction(order._id, "complete")}>
            Complete
          </button>
        )}
      </div>

      {/* Payment Button */}
      {order.paymentStatus === "Unpaid" && (
        <button 
          onClick={() => onPay(order._id)}
          style={{ marginTop: "12px", width: "100%", padding: "10px", background: "#F59E0B", color: "white", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
        >
          <CreditCard size={16} /> Mark as Paid
        </button>
      )}
    </div>
  );
}