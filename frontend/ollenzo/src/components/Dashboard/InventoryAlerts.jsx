import { AlertTriangle, AlertCircle } from "lucide-react";

export default function InventoryAlerts({ alerts }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {alerts.map((alert) => (
        <div 
          key={alert.id} 
          style={{ 
            display: "flex", alignItems: "center", gap: "12px", padding: "12px", 
            borderRadius: "8px", border: "1px solid var(--color-border)",
            background: alert.severity === "critical" ? "#FEF2F2" : "#FFFBEB"
          }}
        >
          {alert.severity === "critical" ? (
            <AlertCircle size={20} color="var(--color-danger)" />
          ) : (
            <AlertTriangle size={20} color="var(--color-warning)" />
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: "14px" }}>{alert.item}</div>
            <div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
              {alert.type} — Current: {alert.current} (Min: {alert.min})
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}