import { useState, useEffect } from "react";
import api from "../api/axios.js";
import "../components/Reports/Reports.css";
import { 
  Wallet, Package, Users, UserCheck, Truck, 
  Ticket, TrendingUp, TrendingDown 
} from "lucide-react";

export default function Reports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("month");

  const filters = [
    { label: "Today", value: "today" },
    { label: "Yesterday", value: "yesterday" },
    { label: "Last 7 Days", value: "7days" },
    { label: "This Month", value: "month" },
    { label: "This Year", value: "year" },
  ];

  const fetchReportData = async () => {
    try {
      const res = await api.get("/reports/overview");
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [activeFilter]);

  if (loading) return <div className="reports-container"><div className="skeleton" style={{ height: "300px" }}></div></div>;

  return (
    <div className="reports-container">
      {/* Header */}
      <div>
        <h1 className="welcome-title">Reports & Business Intelligence</h1>
        <p className="welcome-desc">A comprehensive overview of your restaurant's health.</p>
      </div>

      {/* Global Date Filter */}
      <div className="report-filter-bar">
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

      {/* Financial Overview */}
      <h2 className="panel-title" style={{ marginTop: "12px" }}>Financial Summary</h2>
      <div className="reports-grid-3">
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Income</span>
            <TrendingUp size={20} color="var(--color-success)" />
          </div>
          <div className="kpi-value" style={{ color: "var(--color-success)" }}>
            Rs. {data.financials.totalIncome.toFixed(2)}
          </div>
          <div className="kpi-change">From POS (Pending)</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Expenses</span>
            <TrendingDown size={20} color="var(--color-danger)" />
          </div>
          <div className="kpi-value" style={{ color: "var(--color-danger)" }}>
            Rs. {data.financials.totalExpenses.toFixed(2)}
          </div>
          <div className="kpi-change">Money spent</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Net Profit</span>
            <Wallet size={20} color="var(--color-primary)" />
          </div>
          <div className="kpi-value" style={{ color: data.financials.netProfit >= 0 ? "var(--color-success)" : "var(--color-danger)" }}>
            Rs. {data.financials.netProfit.toFixed(2)}
          </div>
          <div className="kpi-change">Income - Expenses</div>
        </div>
      </div>

      {/* Operations Overview */}
      <h2 className="panel-title" style={{ marginTop: "12px" }}>Operations Summary</h2>
      <div className="reports-grid-2">
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Inventory Value</h2>
            <Package size={20} color="var(--color-text-muted)" />
          </div>
          <div className="kpi-value">Rs. {data.operations.totalInventoryValue.toFixed(2)}</div>
          <p className="kpi-change" style={{ color: data.operations.lowStockItems > 0 ? "var(--color-warning)" : "var(--color-text-faint)" }}>
            {data.operations.lowStockItems} items are low on stock.
          </p>
        </div>
      </div>

      {/* System Entities */}
      <h2 className="panel-title" style={{ marginTop: "12px" }}>System Directory</h2>
      <div className="reports-grid-4">
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Customers</span>
            <Users size={20} color="var(--color-text-faint)" />
          </div>
          <div className="kpi-value">{data.entities.totalCustomers}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Active Employees</span>
            <UserCheck size={20} color="var(--color-text-faint)" />
          </div>
          <div className="kpi-value">{data.entities.totalEmployees}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Active Suppliers</span>
            <Truck size={20} color="var(--color-text-faint)" />
          </div>
          <div className="kpi-value">{data.entities.totalSuppliers}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Active Coupons</span>
            <Ticket size={20} color="var(--color-text-faint)" />
          </div>
          <div className="kpi-value">{data.entities.totalCoupons}</div>
        </div>
      </div>

    </div>
  );
}