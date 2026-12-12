import { useState, useEffect } from "react";
import api from "../api/axios.js";
import "../components/Menu/Menu.css";
import { Plus, X, LayoutGrid, Trash2, Users, Armchair, CheckCircle2 } from "lucide-react";

export default function Tables() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState("4");
  const [floor, setFloor] = useState("Main Hall");
  const [error, setError] = useState("");

  const fetchTables = async () => {
    try {
      const res = await api.get("/menu/tables");
      setTables(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleAddTable = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/menu/tables", {
        tableNumber, capacity: Number(capacity), floor
      });
      setIsModalOpen(false);
      setTableNumber(""); setCapacity("4");
      fetchTables();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add table");
    }
  };

  const handleDeleteTable = async (id) => {
    if (window.confirm("Are you sure you want to delete this table?")) {
      try {
        await api.delete(`/menu/tables/${id}`);
        fetchTables();
      } catch (err) {
        alert("Failed to delete table: " + err.message);
      }
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.put(`/menu/tables/${id}`, { status: newStatus });
      fetchTables();
    } catch (err) {
      alert("Failed to update status: " + err.message);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Occupied":
        return { bg: "#FEF2F2", border: "#FCA5A5", text: "#991B1B", dot: "#EF4444" };
      case "Reserved":
        return { bg: "#FFFBEB", border: "#FDE68A", text: "#92400E", dot: "#F59E0B" };
      case "Cleaning":
        return { bg: "#F3F4F6", border: "#D1D5DB", text: "#4B5563", dot: "#9CA3AF" };
      default:
        return { bg: "#F0FDF4", border: "#86EFAC", text: "#166534", dot: "#22C55E" }; // Available
    }
  };

  if (loading) return <div className="menu-container"><div className="skeleton" style={{ height: "300px" }}></div></div>;

  return (
    <div className="menu-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="welcome-title">Table Management</h1>
          <p className="welcome-desc">Manage your restaurant seating, capacity, and live status.</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Add Table
        </button>
      </div>

      {tables.length === 0 ? (
        <div className="empty-state">
          <LayoutGrid size={48} style={{ opacity: 0.4, marginBottom: "16px" }} />
          <h3>No tables yet</h3>
          <p>Add your first table to start receiving dine-in orders.</p>
        </div>
      ) : (
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", 
          gap: "20px" 
        }}>
          {tables.map((t) => {
            const style = getStatusStyle(t.status);

            return (
              <div 
                key={t._id} 
                style={{
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "12px",
                  overflow: "hidden",
                  boxShadow: "var(--shadow-sm)",
                  display: "flex",
                  flexDirection: "column"
                }}
              >
                {/* Header Section */}
                <div style={{ 
                  background: style.bg, 
                  padding: "20px 16px", 
                  display: "flex", 
                  flexDirection: "column", 
                  alignItems: "center",
                  borderBottom: `1px solid ${style.border}`
                }}>
                  <div style={{ position: "relative" }}>
                    <Armchair size={40} color={style.text} style={{ opacity: 0.9, marginBottom: "8px" }} />
                    <div style={{
                      position: "absolute",
                      top: 0,
                      right: -10,
                      width: "12px",
                      height: "12px",
                      borderRadius: "50%",
                      backgroundColor: style.dot,
                      border: "2px solid white"
                    }}></div>
                  </div>
                  <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "24px", fontWeight: 700, color: style.text }}>
                    {t.tableNumber}
                  </h3>
                  <span style={{ 
                    fontSize: "12px", 
                    fontWeight: 700, 
                    textTransform: "uppercase", 
                    letterSpacing: "1px",
                    color: style.text,
                    opacity: 0.8
                  }}>
                    {t.status}
                  </span>
                </div>

                {/* Details Section */}
                <div style={{ padding: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "14px", color: "var(--color-text-muted)" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <Users size={16} /> {t.capacity} Seats
                    </span>
                    <span>{t.floor}</span>
                  </div>

                  {/* Actions Section */}
                  <div style={{ display: "flex", gap: "8px", marginTop: "16px", borderTop: "1px solid var(--color-border)", paddingTop: "16px" }}>
                    {/* Status Dropdown */}
                    <select 
                      value={t.status}
                      onChange={(e) => handleUpdateStatus(t._id, e.target.value)}
                      style={{ 
                        flex: 1, 
                        padding: "8px", 
                        borderRadius: "6px", 
                        border: "1px solid var(--color-border)",
                        fontFamily: "var(--font-body)",
                        fontSize: "13px",
                        background: "var(--color-bg-secondary)",
                        cursor: "pointer"
                      }}
                    >
                      <option value="Available">Available</option>
                      <option value="Occupied">Occupied</option>
                      <option value="Reserved">Reserved</option>
                      <option value="Cleaning">Cleaning</option>
                    </select>

                    {/* Delete Button */}
                    <button 
                      onClick={() => handleDeleteTable(t._id)}
                      style={{ 
                        background: "#FEF2F2", 
                        border: "1px solid #FCA5A5", 
                        color: "#991B1B", 
                        padding: "8px", 
                        borderRadius: "6px", 
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                      title="Delete Table"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Table Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
              <h2 className="panel-title">Add New Table</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            {error && <div className="login-error">{error}</div>}

            <form onSubmit={handleAddTable} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", gap: "16px" }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Table Number</label>
                  <input type="text" value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} required placeholder="e.g. T1" />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Capacity</label>
                  <input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} required min="1" />
                </div>
              </div>

              <div className="input-group">
                <label>Floor / Section</label>
                <select value={floor} onChange={(e) => setFloor(e.target.value)} style={{ width: "100%", padding: "14px 16px", borderRadius: "10px", border: "1px solid var(--color-border)" }}>
                  <option value="Main Hall">Main Hall</option>
                  <option value="Family Hall">Family Hall</option>
                  <option value="Outdoor">Outdoor</option>
                  <option value="VIP">VIP</option>
                </select>
              </div>

              <button type="submit" className="btn-primary" style={{ justifyContent: "center" }}>Save Table</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}