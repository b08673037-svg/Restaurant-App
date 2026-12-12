import { useState } from "react";

export default function LiveOrders({ orders }) {
  const [filter, setFilter] = useState("All");

  const filteredOrders = orders.filter(o => filter === "All" || o.status === filter);

  const getStatusColor = (status) => {
    if (status === "Pending") return "#FEF3C7";
    if (status === "Preparing") return "#E0F2FE";
    if (status === "Ready") return "#DCFCE7";
    return "var(--color-bg-secondary)";
  };

  return (
    <div>
      {/* Status Filter */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px", overflowX: "auto", paddingBottom: "8px" }}>
        {["All", "Pending", "Preparing", "Ready"].map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            style={{
              padding: "6px 12px", borderRadius: "20px", border: "1px solid var(--color-border)",
              background: filter === status ? "var(--color-primary)" : "transparent",
              color: filter === status ? "white" : "var(--color-text-muted)",
              cursor: "pointer", fontSize: "12px", fontWeight: 500, whiteSpace: "nowrap"
            }}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--color-border)", color: "var(--color-text-muted)", textAlign: "left" }}>
              <th style={{ padding: "8px 0" }}>Order</th>
              <th style={{ padding: "8px 0" }}>Customer</th>
              <th style={{ padding: "8px 0" }}>Type</th>
              <th style={{ padding: "8px 0" }}>Status</th>
              <th style={{ padding: "8px 0", textAlign: "right" }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(order => (
              <tr key={order.id} style={{ borderBottom: "1px solid var(--color-border)" }}>
                <td style={{ padding: "12px 0", fontWeight: 600 }}>{order.id}</td>
                <td style={{ padding: "12px 0" }}>{order.customer}</td>
                <td style={{ padding: "12px 0" }}>{order.type} {order.table !== "-" && `(${order.table})`}</td>
                <td style={{ padding: "12px 0" }}>
                  <span style={{ padding: "4px 8px", borderRadius: "4px", fontSize: "11px", fontWeight: 600, background: getStatusColor(order.status), color: "var(--color-text)" }}>
                    {order.status}
                  </span>
                </td>
                <td style={{ padding: "12px 0", textAlign: "right", fontWeight: 600 }}>Rs. {order.amount.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}