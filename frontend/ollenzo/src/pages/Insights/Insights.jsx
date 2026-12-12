import { useState } from "react";
import "../components/Insights/Insights.css";
import EmptyState from "../components/Dashboard/EmptyState.jsx"; // Reuse the empty state from the dashboard

export default function Insights() {
  const [activeFilter, setActiveFilter] = useState("today");

  const filters = [
    { label: "Today", value: "today" },
    { label: "Yesterday", value: "yesterday" },
    { label: "Last 7 Days", value: "7days" },
    { label: "Last 30 Days", value: "30days" },
    { label: "This Month", value: "month" },
    { label: "This Year", value: "year" },
  ];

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

      {/* Phase 2 Placeholders for the 6 Features */}
      
      {/* Feature 1 & 2 Row */}
      <div className="insights-grid-2">
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Sales Performance Comparison</h2>
          </div>
          <EmptyState message="No sales data available to compare." />
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Peak Hours & Busy Days</h2>
          </div>
          <EmptyState message="Not enough order data to calculate peak hours." />
        </div>
      </div>

      {/* Feature 3 & 4 Row */}
      <div className="insights-grid-2">
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Payment Methods Analysis</h2>
          </div>
          <EmptyState message="No payment records found." />
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Customer Insights</h2>
          </div>
          <EmptyState message="No customer data available yet." />
        </div>
      </div>

      {/* Feature 5 & 6 Row */}
      <div className="insights-grid-2">
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Menu Performance</h2>
          </div>
          <EmptyState message="No menu items have been sold yet." />
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Live Activity Feed</h2>
          </div>
          <EmptyState message="Waiting for live events..." />
        </div>
      </div>

    </div>
  );
}