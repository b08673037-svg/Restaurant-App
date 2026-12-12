import { useState, useEffect } from "react";
import api from "../api/axios.js";
import "../components/Insights/Insights.css";
import EmptyState from "../components/Dashboard/EmptyState.jsx";
import { TrendingUp, TrendingDown, ShoppingBag, Banknote } from "lucide-react";

export default function Insights() {
  const [activeFilter, setActiveFilter] = useState("today");
  const [salesData, setSalesData] = useState(null);
  const [loading, setLoading] = useState(true);

  const filters = [
    { label: "Today", value: "today" },
    { label: "Yesterday", value: "yesterday" },
    { label: "Last 7 Days", value: "7days" },
    { label: "Last 30 Days", value: "30days" },
    { label: "This Month", value: "month" },
    { label: "This Year", value: "year" },
  ];

  useEffect(() => {
    const fetchSalesData = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/insights/sales?period=${activeFilter}`);
        setSalesData(res.data.data);
      } catch (err) {
        console.error("Failed to fetch insights:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSalesData();
  }, [activeFilter]);

  return (
    <div className="insights-container">
      {/* Header */}
      <div className="insights-header">
        <div>
          <h1 className="insights-title">Business Insights</h1>
          <p className="insights-desc">Deep dive into your restaurant's performance and customer behavior.</p>
        </div>
      </div>

      {/* Global Date Filter */}
      <div className="date-filter-bar">
        {filters.map((f) => (
          <button
            key={f.value}
            className={`filter-btn ${activeFilter === f.value ? "active" : ""}`}
            onClick={() => setActiveFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Sales Performance Block */}
      <div className="insights-grid-2">
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Sales Performance Comparison</h2>
          </div>
          
          {loading ? (
            <div className="skeleton" style={{ height: "200px", marginTop: "16px" }}></div>
          ) : salesData ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px", marginTop: "16px" }}>
              
              {/* Revenue Row */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "16px", borderBottom: "1px solid var(--color-border)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ background: "var(--color-soft-olive)", padding: "12px", borderRadius: "8px" }}>
                    <Banknote size={24} color="var(--color-primary)" />
                  </div>
                  <div>
                    <p style={{ fontSize: "14px", color: "var(--color-text-muted)", marginBottom: "4px" }}>Total Revenue</p>
                    <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "24px" }}>Rs. {salesData.revenue.value.toLocaleString()}</h3>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ 
                    display: "inline-flex", alignItems: "center", gap: "4px", padding: "4px 8px", borderRadius: "20px", fontSize: "13px", fontWeight: 600,
                    background: salesData.revenue.change.includes("+") ? "#DCFCE7" : "#FEE2E2",
                    color: salesData.revenue.change.includes("+") ? "#166534" : "#991B1B"
                  }}>
                    {salesData.revenue.change.includes("+") ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {salesData.revenue.change}
                  </span>
                  <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "4px" }}>vs previous period</p>
                </div>
              </div>

              {/* Orders Row */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "16px", borderBottom: "1px solid var(--color-border)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ background: "var(--color-bg-secondary)", padding: "12px", borderRadius: "8px" }}>
                    <ShoppingBag size={24} color="var(--color-text-muted)" />
                  </div>
                  <div>
                    <p style={{ fontSize: "14px", color: "var(--color-text-muted)", marginBottom: "4px" }}>Total Orders</p>
                    <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "24px" }}>{salesData.orders.value}</h3>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ 
                    display: "inline-flex", alignItems: "center", gap: "4px", padding: "4px 8px", borderRadius: "20px", fontSize: "13px", fontWeight: 600,
                    background: salesData.orders.change.includes("+") ? "#DCFCE7" : "#FEE2E2",
                    color: salesData.orders.change.includes("+") ? "#166534" : "#991B1B"
                  }}>
                    {salesData.orders.change.includes("+") ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {salesData.orders.change}
                  </span>
                  <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "4px" }}>vs previous period</p>
                </div>
              </div>

              {/* AOV Row */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ background: "var(--color-bg-secondary)", padding: "12px", borderRadius: "8px" }}>
                    <TrendingUp size={24} color="var(--color-text-muted)" />
                  </div>
                  <div>
                    <p style={{ fontSize: "14px", color: "var(--color-text-muted)", marginBottom: "4px" }}>Average Order Value</p>
                    <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "24px" }}>Rs. {salesData.aov.value.toFixed(2)}</h3>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ 
                    display: "inline-flex", alignItems: "center", gap: "4px", padding: "4px 8px", borderRadius: "20px", fontSize: "13px", fontWeight: 600,
                    background: salesData.aov.change.includes("+") ? "#DCFCE7" : "#FEE2E2",
                    color: salesData.aov.change.includes("+") ? "#166534" : "#991B1B"
                  }}>
                    {salesData.aov.change.includes("+") ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {salesData.aov.change}
                  </span>
                  <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "4px" }}>vs previous period</p>
                </div>
              </div>

            </div>
          ) : (
            <EmptyState message="No sales data available." />
          )}
        </div>

        {/* Placeholders for future insights */}
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Peak Hours & Busy Days</h2>
          </div>
          <EmptyState message="Not enough order data to calculate peak hours." />
        </div>
      </div>
    </div>
  );
}