import { useState, useEffect } from "react";
import api from "../api/axios.js";
import "../components/Manager/Manager.css";
import { ClipboardList, LayoutGrid, Bell, AlertTriangle, Users, Activity, Calendar } from "lucide-react";
import TableOverview from "../components/Dashboard/TableOverview.jsx";
import LiveOrders from "../components/Dashboard/LiveOrders.jsx";
import { useNavigate } from "react-router-dom";

export default function ManagerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("today");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/dashboard/overview?period=${period}`);
        setData(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [period]);

  if (loading) return <div className="manager-container"><div className="skeleton" style={{ height: "400px" }}></div></div>;
  if (!data) return <div className="manager-container">Error loading data.</div>;

  return (
    <div className="manager-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="welcome-title">Manager Operations</h1>
          <p className="welcome-desc">Live overview of restaurant activity and staff.</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <Calendar size={16} style={{ position: "absolute", left: 12, color: "var(--color-text-faint)" }} />
            <select 
              value={period} 
              onChange={(e) => setPeriod(e.target.value)}
              style={{ padding: "8px 12px 8px 36px", borderRadius: "8px", border: "1px solid var(--color-border)", background: "var(--color-surface)", fontFamily: "var(--font-body)", fontSize: "14px", cursor: "pointer" }}
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>
          <span style={{ display: "flex", alignItems: "center", gap: "8px", background: "var(--color-soft-olive)", padding: "8px 16px", borderRadius: "20px", fontWeight: 600, color: "var(--color-primary)" }}>
            <Activity size={18} /> Live
          </span>
        </div>
      </div>
      
      {/* KPI Cards */}
      <div className="manager-kpi-grid">
        <div className="kpi-card" onClick={() => navigate("/pos")} style={{ cursor: "pointer" }}>
          <div className="kpi-header">
            <span className="kpi-title">Active Orders</span>
            <ClipboardList size={20} color="var(--color-text-muted)" />
          </div>
          <div className="kpi-value">{data.kpis.orders.value}</div>
          <p style={{ fontSize: "12px", color: "var(--color-text-faint)", marginTop: "8px" }}>Go to POS</p>
        </div>
        <div className="kpi-card" onClick={() => navigate("/tables")} style={{ cursor: "pointer" }}>
          <div className="kpi-header">
            <span className="kpi-title">Occupied Tables</span>
            <LayoutGrid size={20} color="var(--color-text-muted)" />
          </div>
          <div className="kpi-value">{data.tableStats.occupied} <span style={{ fontSize: "14px", color: "var(--color-text-muted)" }}>/ {data.tableStats.total}</span></div>
          <p style={{ fontSize: "12px", color: "var(--color-text-faint)", marginTop: "8px" }}>Manage Tables</p>
        </div>
        <div className="kpi-card" onClick={() => navigate("/waiter")} style={{ cursor: "pointer" }}>
          <div className="kpi-header">
            <span className="kpi-title">Service Requests</span>
            <Bell size={20} color="var(--color-warning)" />
          </div>
          <div className="kpi-value" style={{ color: data.kpis.pendingRequests > 0 ? "var(--color-warning)" : "inherit" }}>
            {data.kpis.pendingRequests}
          </div>
          <p style={{ fontSize: "12px", color: "var(--color-text-faint)", marginTop: "8px" }}>Go to Waiter App</p>
        </div>
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Inventory Alerts</span>
            <AlertTriangle size={20} color="var(--color-danger)" />
          </div>
          <div className="kpi-value" style={{ color: data.inventoryAlerts.length > 0 ? "var(--color-danger)" : "inherit" }}>
            {data.inventoryAlerts.length}
          </div>
          <p style={{ fontSize: "12px", color: "var(--color-text-faint)", marginTop: "8px" }}>Requires attention</p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="manager-grid">
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Live Floor Plan</h2>
            <span style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>{data.tableStats.available} Available</span>
          </div>
          {data.tables.length === 0 ? (
            <div className="empty-state"><p>No tables configured.</p></div>
          ) : (
            <TableOverview stats={data.tableStats} tables={data.tables} />
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Live Orders</h2>
          </div>
          {data.recentOrders.length === 0 ? (
            <div className="empty-state">
              <ClipboardList size={32} style={{ opacity: 0.3, marginBottom: "12px" }} />
              <p>No active orders right now.</p>
            </div>
          ) : (
            <LiveOrders orders={data.recentOrders} />
          )}
        </div>
      </div>

      {/* Inventory Alerts Section */}
      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Inventory Alerts</h2>
          <AlertTriangle size={20} color="var(--color-text-muted)" />
        </div>
        {data.inventoryAlerts.length === 0 ? (
          <div className="empty-state">
            <p>All stock levels are healthy.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "16px" }}>
            {data.inventoryAlerts.map(alert => (
              <div key={alert.id} style={{ padding: "12px 16px", borderRadius: "8px", border: "1px solid var(--color-border)", background: alert.severity === "critical" ? "#FEF2F2" : "#FFFBEB", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h4 style={{ fontWeight: 600 }}>{alert.item}</h4>
                  <p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>Current: {alert.current} (Min: {alert.min})</p>
                </div>
                <span className={`status-pill ${alert.severity === "critical" ? "status-inactive" : "status-low"}`}>{alert.type}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}