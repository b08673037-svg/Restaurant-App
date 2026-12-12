import { useState, useEffect } from "react";
import { io } from "socket.io-client";
import api from "../../api/axios.js";
import { Bell, CheckCircle, Utensils } from "lucide-react";

export default function ServiceRequests() {
  const [requests, setRequests] = useState([]);

  const fetchRequests = async () => {
    try {
      const res = await api.get("/waiter/requests");
      setRequests(res.data.data);
    } catch (err) {
      console.error("Failed to fetch requests", err);
    }
  };

  useEffect(() => {
    fetchRequests();

    const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", {
      withCredentials: true,
    });

    // Listen for new requests (matching backend event)
    socket.on("service:new", (newRequest) => {
      setRequests((prev) => [newRequest, ...prev]);
    });

    // Listen for resolved requests (matching backend event)
    socket.on("service:resolved", (resolvedId) => {
      setRequests((prev) => prev.filter((r) => r._id !== resolvedId));
    });

    return () => socket.disconnect();
  }, []);

  const handleComplete = async (id) => {
    try {
      await api.put(`/waiter/requests/${id}/complete`);
      setRequests((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      alert("Failed to complete request");
    }
  };

  if (requests.length === 0) return null;

  return (
    <div style={{
      background: "#FFFBEB",
      border: "1px solid #FDE68A",
      borderRadius: "12px",
      padding: "16px",
      marginBottom: "24px",
      boxShadow: "var(--shadow-sm)"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px", color: "#B45309" }}>
        <Bell size={20} />
        <h3 style={{ margin: 0, fontWeight: "600", fontSize: "16px" }}>Live Service Requests</h3>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {requests.map((req) => (
          <div key={req._id} style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            background: "white", padding: "12px 16px", borderRadius: "8px", border: "1px solid #FDE68A"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ background: "#FEF3C7", padding: "8px", borderRadius: "50%", color: "#B45309" }}>
                <Utensils size={16} />
              </div>
              <div>
                <div style={{ fontWeight: "600", fontSize: "14px", color: "#92400E" }}>
                  Table {req.tableNumber}
                </div>
                <div style={{ fontSize: "12px", color: "#B45309" }}>
                  {req.requestType}
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => handleComplete(req._id)}
              style={{
                display: "flex", alignItems: "center", gap: "6px",
                background: "#10B981", color: "white", border: "none",
                padding: "8px 12px", borderRadius: "6px", fontSize: "13px",
                fontWeight: "500", cursor: "pointer"
              }}
            >
              <CheckCircle size={14} /> Resolve
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}