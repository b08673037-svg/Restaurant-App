import { Utensils } from "lucide-react";

export default function PopularDishes({ dishes }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "24px" }}>
      {dishes.map((dish) => (
        <div 
          key={dish.id} 
          style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "12px", overflow: "hidden", transition: "transform 0.2s, box-shadow 0.2s", cursor: "pointer", boxShadow: "var(--shadow-sm)" }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "var(--shadow-md)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "var(--shadow-sm)"; }}
        >
          <div style={{ position: "relative", height: "160px", width: "100%" }}>
            {dish.image ? (
              <img src={dish.image} alt={dish.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ width: "100%", height: "100%", background: "var(--color-soft-olive)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Utensils size={40} color="var(--color-primary)" style={{ opacity: 0.5 }} />
              </div>
            )}
            <span style={{ position: "absolute", top: "12px", left: "12px", background: "rgba(255, 255, 255, 0.9)", color: "var(--color-text)", padding: "4px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: 700, backdropFilter: "blur(4px)" }}>
              {dish.category}
            </span>
          </div>

          <div style={{ padding: "16px" }}>
            <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "16px", fontWeight: 600, color: "var(--color-text)", marginBottom: "8px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {dish.name}
            </h3>
            
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginBottom: "2px" }}>Revenue</p>
                <p style={{ fontFamily: "var(--font-body)", fontSize: "16px", fontWeight: 700, color: "var(--color-primary)" }}>
                  Rs. {dish.revenue.toFixed(2)} {/* <-- Fixed */}
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginBottom: "2px" }}>Sold</p>
                <p style={{ fontFamily: "var(--font-body)", fontSize: "14px", fontWeight: 600, color: "var(--color-text)" }}>
                  {dish.qty} plates
                </p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}