import { Users, Armchair } from "lucide-react";

export default function TableOverview({ stats, tables }) {
  // Safety fallback if data is missing
  if (!stats) return <div className="empty-state"><p>Table data unavailable.</p></div>;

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

  return (
    <div>
      {/* Summary Stats */}
      <div style={{ display: "flex", gap: "16px", marginBottom: "24px", fontSize: "13px", color: "var(--color-text-muted)" }}>
        <span>Total: <strong>{stats.total}</strong></span>
        <span>Occupied: <strong style={{ color: "#EF4444" }}>{stats.occupied}</strong></span>
        <span>Reserved: <strong style={{ color: "#F59E0B" }}>{stats.reserved}</strong></span>
        <span>Available: <strong style={{ color: "#22C55E" }}>{stats.available}</strong></span>
      </div>
      
      {!tables || tables.length === 0 ? (
        <div className="empty-state" style={{ minHeight: "150px" }}>
          <Armchair size={40} style={{ opacity: 0.4, marginBottom: "12px" }} />
          <p>No tables configured yet.</p>
        </div>
      ) : (
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", 
          gap: "16px" 
        }}>
          {tables.map((table) => {
            const style = getStatusStyle(table.status);

            return (
              <div 
                key={table.id} 
                style={{
                  background: style.bg,
                  border: `1px solid ${style.border}`,
                  borderRadius: "12px",
                  padding: "20px 16px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                  transition: "transform 0.2s",
                  cursor: "pointer"
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
                onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
              >
                {/* Status Dot */}
                <div style={{
                  position: "absolute",
                  top: "12px",
                  right: "12px",
                  width: "10px",
                  height: "10px",
                  borderRadius: "50%",
                  backgroundColor: style.dot
                }}></div>

                <Armchair size={28} color={style.text} style={{ marginBottom: "8px", opacity: 0.8 }} />
                
                <h3 style={{ 
                  fontFamily: "var(--font-heading)", 
                  fontSize: "20px", 
                  fontWeight: 700, 
                  color: style.text,
                  marginBottom: "4px"
                }}>
                  {table.id}
                </h3>
                
                <span style={{ 
                  fontSize: "12px", 
                  fontWeight: 600, 
                  textTransform: "uppercase", 
                  letterSpacing: "0.5px",
                  color: style.text,
                  opacity: 0.8,
                  marginBottom: "8px"
                }}>
                  {table.status}
                </span>

                <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", color: style.text, opacity: 0.7 }}>
                  <Users size={12} />
                  <span>{table.guests || 0} Seats</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}