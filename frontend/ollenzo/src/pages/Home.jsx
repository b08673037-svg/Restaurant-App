import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // <-- Import useNavigate
import api from "../api/axios.js";
import "../components/Dashboard/Dashboard.css";
import WelcomeHeader from "../components/Dashboard/WelcomeHeader.jsx";
import KpiCards from "../components/Dashboard/KpiCards.jsx";
import RevenueChart from "../components/Dashboard/RevenueChart.jsx";
import OrderDistribution from "../components/Dashboard/OrderDistribution.jsx";
import TableOverview from "../components/Dashboard/TableOverview.jsx";
import PopularDishes from "../components/Dashboard/PopularDishes.jsx";
import LiveOrders from "../components/Dashboard/LiveOrders.jsx";
import RecentOrders from "../components/Dashboard/RecentOrders.jsx";
import InventoryAlerts from "../components/Dashboard/InventoryAlerts.jsx";
import ServiceRequests from "../components/Dashboard/ServiceRequests.jsx";

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [period, setPeriod] = useState("today");
  const navigate = useNavigate(); // <-- Initialize navigate

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError(false);
      try {
        const res = await api.get(`/dashboard/overview?period=${period}`);
        setData(res.data.data);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [period]);

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="skeleton" style={{ height: "80px", marginBottom: "20px" }}></div>
        <div className="kpi-grid">
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: "140px" }}></div>)}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="dashboard-container">
        <div className="panel" style={{ textAlign: "center", padding: "60px" }}>
          <h2 style={{ color: "var(--color-danger)", marginBottom: "12px" }}>Failed to load dashboard</h2>
          <p style={{ color: "var(--color-text-muted)", marginBottom: "20px" }}>Please check your connection and try again.</p>
          <button className="btn-primary" onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <WelcomeHeader />
      <KpiCards summary={data.kpis} />

      {/* Row 1: Revenue & Order Type */}
      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Revenue Overview</h2>
            <select className="filter-select" value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="today">Today</option>
              <option value="week">This Week</option>
            </select>
          </div>
          {data.revenueData && data.revenueData.length > 0 ? (
            <RevenueChart data={data.revenueData} />
          ) : (
            <div className="empty-state">
              <p>No revenue data yet. Create an order in POS to see data.</p>
            </div>
          )}
        </div>
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Orders by Type</h2>
          </div>
          {data.orderDistribution && data.orderDistribution.some(d => d.value > 0) ? (
            <OrderDistribution data={data.orderDistribution} />
          ) : (
            <div className="empty-state">
              <p>No orders placed yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Tables & Live Orders */}
      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Table Status</h2>
            <button 
              onClick={() => navigate("/tables")} // <-- Navigate to Tables
              style={{ background: "none", border: "none", color: "var(--color-primary)", fontWeight: 500, cursor: "pointer" }}
            >
              View All
            </button>
          </div>
          <TableOverview stats={data.tableStats} tables={data.tables} />
        </div>
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Live Orders</h2>
            <button 
              onClick={() => navigate("/pos")} // <-- Navigate to POS
              style={{ background: "none", border: "none", color: "var(--color-primary)", fontWeight: 500, cursor: "pointer" }}
            >
              View All
            </button>
          </div>
          {data.recentOrders && data.recentOrders.length > 0 ? (
            <LiveOrders orders={data.recentOrders} />
          ) : (
            <div className="empty-state">
              <p>No live orders.</p>
            </div>
          )}
        </div>
      </div>

      {/* Row 3: Popular Dishes */}
      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Popular Dishes</h2>
          <button 
            onClick={() => navigate("/menu")} // <-- Navigate to Menu
            style={{ background: "none", border: "none", color: "var(--color-primary)", fontWeight: 500, cursor: "pointer" }}
          >
            View Menu
          </button>
        </div>
        {data.popularDishes && data.popularDishes.length > 0 ? (
          <PopularDishes dishes={data.popularDishes} />
        ) : (
          <div className="empty-state">
            <p>No dish sales data yet.</p>
          </div>
        )}
      </div>

      {/* Row 4: Recent Orders & Inventory Alerts */}
      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Recent Orders</h2>
            <button 
              onClick={() => navigate("/pos")} // <-- Navigate to POS (or a dedicated history page)
              style={{ background: "none", border: "none", color: "var(--color-primary)", fontWeight: 500, cursor: "pointer" }}
            >
              View All
            </button>
          </div>
          {data.recentOrders && data.recentOrders.length > 0 ? (
            <RecentOrders orders={data.recentOrders} />
          ) : (
            <div className="empty-state">
              <p>No recent orders yet.</p>
            </div>
          )}
        </div>
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Inventory Alerts</h2>
            <button 
              onClick={() => navigate("/inventory")} // <-- Navigate to Inventory
              style={{ background: "none", border: "none", color: "var(--color-primary)", fontWeight: 500, cursor: "pointer" }}
            >
              View Inventory
            </button>
          </div>
          <InventoryAlerts alerts={data.inventoryAlerts || []} />
        </div>
      </div>
    </div>
  );
}