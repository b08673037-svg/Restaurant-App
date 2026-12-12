import { Banknote, ShoppingBag, Users, TrendingUp } from "lucide-react";

export default function KpiCards({ summary }) {
  if (!summary) return null;

  const cards = [
    { 
      title: "Total Revenue", 
      value: `Rs. ${summary.revenue.value.toFixed(2)}`, // <-- Fixed
      change: summary.revenue.change, 
      icon: <Banknote size={20} /> 
    },
    { 
      title: "Total Orders", 
      value: summary.orders.value, 
      change: summary.orders.change, 
      icon: <ShoppingBag size={20} /> 
    },
    { 
      title: "Customers Served", 
      value: summary.customers.value, 
      change: summary.customers.change, 
      icon: <Users size={20} /> 
    },
    { 
      title: "Avg. Order Value", 
      value: `Rs. ${summary.aov.value.toFixed(2)}`, // <-- Fixed
      change: summary.aov.change, 
      icon: <TrendingUp size={20} /> 
    },
  ];

  return (
    <div className="kpi-grid">
      {cards.map((c, i) => (
        <div className="kpi-card" key={i}>
          <div className="kpi-header">
            <span className="kpi-title">{c.title}</span>
            <span className="kpi-icon">{c.icon}</span>
          </div>
          <div className="kpi-value">{c.value}</div>
          <div className="kpi-change" style={{ color: c.change.includes("-") ? "var(--color-danger)" : "var(--color-success)" }}>
            <strong>{c.change}</strong> vs yesterday
          </div>
        </div>
      ))}
    </div>
  );
}