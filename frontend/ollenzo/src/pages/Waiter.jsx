import { useState, useEffect, useRef } from "react";
import api from "../api/axios.js";
import "../components/Waiter/Waiter.css";
import { LayoutGrid, Bell, ClipboardList, User, CheckCircle, Volume2, VolumeX, PlayCircle } from "lucide-react";
import { useSocket } from "../context/SocketContext.jsx";

export default function Waiter() {
  const [data, setData] = useState({ tables: [], activeOrders: [], requests: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("tables");
  
  // Audio State
  const [isAudioReady, setIsAudioReady] = useState(false);
  const [isRinging, setIsRinging] = useState(false);
  
  const socket = useSocket();
  const audioRef = useRef(null);

  // Initialize Audio with a LOCAL file path
  useEffect(() => {
    // Ensure you have placed a file named bell.mp3 inside the public folder
    audioRef.current = new Audio("/bell.mp3");
    audioRef.current.loop = true; 
    audioRef.current.volume = 1.0;
    audioRef.current.load(); // Preload the audio
  }, []);

  const startShift = () => {
    if (audioRef.current) {
      // Play the audio directly on click. This satisfies the autoplay policy.
      audioRef.current.play()
        .then(() => {
          // If it plays successfully, pause it immediately for the actual notification later
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
          setIsAudioReady(true);
        })
        .catch((err) => {
          console.error("Audio play failed:", err);
          alert("Failed to load audio. Please ensure bell.mp3 exists in the public folder and refresh.");
        });
    }
  };

  const fetchDashboard = async () => {
    try {
      const res = await api.get("/waiter/dashboard");
      setData(res.data.data);
      
      // If no requests exist, stop ringing
      if (res.data.data.requests.length === 0) {
        stopRinging();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // Socket & Sound Logic
  useEffect(() => {
    if (!socket) return;

    const handleNewRequest = () => {
      fetchDashboard(); // Refresh list
      
      // Play bell if audio is unlocked
      if (isAudioReady && audioRef.current) {
        setIsRinging(true);
        audioRef.current.play().catch(err => console.log("Audio play failed:", err));
      }
    };

    const handleOrderUpdate = () => fetchDashboard();

    socket.on("service:new", handleNewRequest);
    socket.on("order:updated", handleOrderUpdate);

    return () => {
      socket.off("service:new", handleNewRequest);
      socket.off("order:updated", handleOrderUpdate);
    };
  }, [socket, isAudioReady]);

  const stopRinging = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsRinging(false);
    }
  };

  const handleCompleteRequest = async (id) => {
    try {
      await api.patch(`/waiter/requests/${id}/complete`);
      fetchDashboard();
    } catch (err) {
      alert("Failed to complete request");
    }
  };

  if (loading) return <div style={{ padding: 40 }}>Loading Waiter Dashboard...</div>;

  // --- SHOW "START SHIFT" SCREEN IF AUDIO IS NOT READY ---
  if (!isAudioReady) {
    return (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100vh", background: "var(--color-bg)", padding: 20 }}>
        <div style={{ background: "white", padding: 40, borderRadius: 24, textAlign: "center", maxWidth: 400, boxShadow: "var(--shadow-md)" }}>
          <Volume2 size={64} color="var(--color-primary)" style={{ margin: "0 auto 24px" }} />
          <h2 style={{ fontFamily: "var(--font-heading)", fontSize: 24, marginBottom: 12 }}>Waiter Shift Start</h2>
          <p style={{ color: "var(--color-text-muted)", marginBottom: 32, lineHeight: 1.6 }}>
            Please start your shift to enable service request notifications. You will hear a bell when a customer calls.
          </p>
          <button 
            onClick={startShift}
            style={{ background: "var(--color-primary)", color: "white", border: "none", padding: "16px 32px", borderRadius: 30, fontSize: 16, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, width: "100%", justifyContent: "center" }}
          >
            <PlayCircle size={20} /> Start Shift
          </button>
        </div>
      </div>
    );
  }

  // --- MAIN DASHBOARD ---
  return (
    <div className="waiter-container">
      {/* Header */}
      <div className="waiter-header">
        <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "20px" }}>Waiter Dashboard</h2>
        
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          {isRinging ? (
            <button onClick={stopRinging} style={{ background: "var(--color-danger)", color: "white", border: "none", padding: "8px 16px", borderRadius: "20px", fontSize: "13px", fontWeight: "bold", display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", animation: "pulse 1s infinite" }}>
              <VolumeX size={16} /> Stop Ringing
            </button>
          ) : (
            <div style={{ background: "var(--color-success)", color: "white", padding: "6px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "bold", display: "flex", alignItems: "center", gap: "6px" }}>
              <Volume2 size={14} /> Sound Active
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "14px", fontWeight: 500 }}>Tablet 01</span>
            <User size={20} color="var(--color-primary)" />
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="waiter-content">
        
        {/* TABLES TAB */}
        {activeTab === "tables" && (
          <div>
            <h3 style={{ marginBottom: "16px", fontFamily: "var(--font-heading)" }}>My Tables</h3>
            <div className="waiter-table-grid">
              {data.tables.map(table => {
                let statusClass = "available";
                if (table.status === "Occupied") statusClass = "occupied";
                const hasReadyOrder = data.activeOrders.some(o => o.tableNumber === table.tableNumber && o.status === "Ready");
                if (hasReadyOrder) statusClass = "ready";

                return (
                  <div key={table._id} className={`waiter-table-card ${statusClass}`}>
                    <h2 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "4px" }}>{table.tableNumber}</h2>
                    <p style={{ fontSize: "12px", textTransform: "uppercase", fontWeight: 600 }}>{table.status}</p>
                    <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "4px" }}>{table.capacity} Seats</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* REQUESTS TAB */}
        {activeTab === "requests" && (
          <div>
            <h3 style={{ marginBottom: "16px", fontFamily: "var(--font-heading)" }}>Service Requests</h3>
            {data.requests.length === 0 ? (
              <p style={{ color: "var(--color-text-muted)" }}>No pending requests.</p>
            ) : (
              data.requests.map(req => (
                <div key={req._id} className="request-item" style={{ borderLeftColor: "var(--color-danger)" }}>
                  <div>
                    <h4 style={{ fontSize: "16px", fontWeight: 600, color: "var(--color-primary)" }}>{req.requestType}</h4>
                    <p style={{ fontSize: "14px", fontWeight: 500 }}>Table {req.tableNumber}</p>
                    <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "4px" }}>
                      {new Date(req.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <button 
                    onClick={() => handleCompleteRequest(req._id)}
                    style={{ background: "var(--color-success)", color: "white", border: "none", padding: "10px 16px", borderRadius: "8px", display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontWeight: 600 }}
                  >
                    <CheckCircle size={18} /> Done
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === "orders" && (
          <div>
            <h3 style={{ marginBottom: "16px", fontFamily: "var(--font-heading)" }}>Active Orders</h3>
            {data.activeOrders.length === 0 ? (
              <p style={{ color: "var(--color-text-muted)" }}>No active orders.</p>
            ) : (
              data.activeOrders.map(order => (
                <div key={order._id} style={{ background: "white", padding: "16px", borderRadius: "8px", marginBottom: "12px", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <strong>{order.orderNumber}</strong>
                    <span style={{ color: order.status === "Ready" ? "var(--color-success)" : "var(--color-warning)", fontWeight: 600 }}>{order.status}</span>
                  </div>
                  <p style={{ fontSize: "14px", color: "var(--color-text-muted)" }}>Table {order.tableNumber}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="waiter-bottom-nav">
        <button className={`waiter-nav-item ${activeTab === "tables" ? "active" : ""}`} onClick={() => setActiveTab("tables")}>
          <LayoutGrid size={24} /> Tables
        </button>
        <button className={`waiter-nav-item ${activeTab === "orders" ? "active" : ""}`} onClick={() => setActiveTab("orders")}>
          <ClipboardList size={24} /> Orders
        </button>
        <button className={`waiter-nav-item ${activeTab === "requests" ? "active" : ""}`} onClick={() => setActiveTab("requests")}>
          <div style={{ position: "relative" }}>
            <Bell size={24} /> Requests
            {data.requests.length > 0 && (
              <span style={{ position: "absolute", top: -6, right: -8, background: "var(--color-danger)", color: "white", fontSize: "10px", fontWeight: "bold", padding: "2px 6px", borderRadius: "10px", animation: "pulse 1s infinite" }}>
                {data.requests.length}
              </span>
            )}
          </div>
        </button>
      </div>
    </div>
  );
}