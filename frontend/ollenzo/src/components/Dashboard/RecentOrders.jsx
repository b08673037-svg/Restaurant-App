import { useState } from "react";
import { Search } from "lucide-react";

export default function RecentOrders({ orders }) {
  const [search, setSearch] = useState("");

  const filteredOrders = orders.filter(o => 
    o.customer.toLowerCase().includes(search.toLowerCase()) || 
    o.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Search Bar */}
      <div style={{ position: "relative", marginBottom: "16px" }}>
        <Search size={16} color="var(--color-text-faint)" style={{ position: "absolute", left: 12, top: 10 }} />
        <input
          type="text"
          placeholder="Search by order ID or customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: "100%", padding: "10px 10px 10px 36px", borderRadius: "8px", border: "1px solid var(--color-border)", outline: "none", fontSize: "14px" }}
        />
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--color-border)", color: "var(--color-text-muted)", textAlign: "left" }}>
              <th style={{ padding: "8px 0" }}>Order ID</th>
              <th style={{ padding: "8px 0" }}>Customer</th>
              <th style={{ padding: "8px 0" }}>Type</th>
              <th style={{ padding: "8px 0" }}>Payment</th>
              <th style={{ padding: "8px 0", textAlign: "right" }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(order => (
              <tr key={order.id} style={{ borderBottom: "1px solid var(--color-border)" }}>
                <td style={{ padding: "12px 0", fontWeight: 600 }}>{order.id}</td>
                <td style={{ padding: "12px 0" }}>{order.customer}</td>
                <td style={{ padding: "12px 0" }}>{order.type}</td>
                <td style={{ padding: "12px 0" }}>
                  <span style={{ color: order.payment === "Paid" ? "var(--color-success)" : "var(--color-warning)", fontWeight: 600 }}>
                    {order.payment}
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