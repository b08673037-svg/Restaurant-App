import { useState, useEffect } from "react";
import api from "../api/axios.js";
import "../components/Inventory/Inventory.css";
import { Package, AlertTriangle, Banknote, Plus, X } from "lucide-react";

export default function Inventory() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Vegetables");
  const [unit, setUnit] = useState("kg");
  const [currentStock, setCurrentStock] = useState("");
  const [minStockLevel, setMinStockLevel] = useState("");
  const [costPerUnit, setCostPerUnit] = useState("");
  const [error, setError] = useState("");

  const fetchInventory = async () => {
    try {
      const res = await api.get("/inventory/items");
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleAddItem = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/inventory/items", {
        name,
        category,
        unit,
        currentStock: Number(currentStock),
        minStockLevel: Number(minStockLevel),
        costPerUnit: Number(costPerUnit),
      });
      setIsModalOpen(false);
      setName(""); setCurrentStock(""); setMinStockLevel(""); setCostPerUnit("");
      fetchInventory();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add item");
    }
  };

  if (loading) return <div className="inventory-container"><div className="skeleton" style={{ height: "200px" }}></div></div>;

  return (
    <div className="inventory-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="welcome-title">Inventory & Stock</h1>
          <p className="welcome-desc">Manage your ingredients, packaging, and stock levels.</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Add Item
        </button>
      </div>

      {/* KPIs */}
      <div className="inventory-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Items</span>
            <Package size={20} color="var(--color-text-faint)" />
          </div>
          <div className="kpi-value">{data.stats.totalItems}</div>
          <div className="kpi-change">Active inventory items</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Stock Value</span>
            <Banknote size={20} color="var(--color-success)" />
          </div>
          <div className="kpi-value" style={{ color: "var(--color-success)" }}>
            Rs. {data.stats.totalValue.toFixed(2)}
          </div>
          <div className="kpi-change">Estimated value of current stock</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Low Stock Alerts</span>
            <AlertTriangle size={20} color="var(--color-warning)" />
          </div>
          <div className="kpi-value" style={{ color: data.stats.lowStockCount > 0 ? "var(--color-warning)" : "var(--color-text)" }}>
            {data.stats.lowStockCount}
          </div>
          <div className="kpi-change">Items below minimum level</div>
        </div>
      </div>

      {/* Table */}
      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Inventory Items</h2>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Category</th>
                <th>Stock Level</th>
                <th>Cost / Unit</th>
                <th>Total Value</th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center", padding: "40px", color: "var(--color-text-muted)" }}>
                    No inventory items found. Add your first item.
                  </td>
                </tr>
              ) : (
                data.items.map((item) => {
                  let badgeClass = "stock-good";
                  let badgeText = "In Stock";
                  if (item.currentStock === 0) { badgeClass = "stock-out"; badgeText = "Out of Stock"; }
                  else if (item.currentStock <= item.minStockLevel) { badgeClass = "stock-low"; badgeText = "Low Stock"; }

                  return (
                    <tr key={item._id}>
                      <td style={{ fontWeight: 500 }}>{item.name}</td>
                      <td>{item.category}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span className={`stock-badge ${badgeClass}`}>{badgeText}</span>
                          <span>{item.currentStock} {item.unit}</span>
                        </div>
                      </td>
                      <td>Rs. {item.costPerUnit.toFixed(2)}</td>
                      <td style={{ fontWeight: 600 }}>Rs. {(item.currentStock * item.costPerUnit).toFixed(2)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Item Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
              <h2 className="panel-title">Add New Inventory Item</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            {error && <div className="login-error">{error}</div>}

            <form onSubmit={handleAddItem} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="input-group">
                <label>Item Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Chicken Breast" />
              </div>

              <div style={{ display: "flex", gap: "16px" }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: "100%", padding: "14px 16px", borderRadius: "10px", border: "1px solid var(--color-border)" }}>
                    <option value="Meat & Poultry">Meat & Poultry</option>
                    <option value="Vegetables">Vegetables</option>
                    <option value="Dairy">Dairy</option>
                    <option value="Packaging">Packaging</option>
                  </select>
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Unit</label>
                  <select value={unit} onChange={(e) => setUnit(e.target.value)} style={{ width: "100%", padding: "14px 16px", borderRadius: "10px", border: "1px solid var(--color-border)" }}>
                    <option value="kg">kg</option>
                    <option value="grams">grams</option>
                    <option value="pieces">pieces</option>
                    <option value="liters">liters</option>
                    <option value="packets">packets</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", gap: "16px" }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Current Stock</label>
                  <input type="number" value={currentStock} onChange={(e) => setCurrentStock(e.target.value)} required min="0" step="0.01" />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Min. Alert Level</label>
                  <input type="number" value={minStockLevel} onChange={(e) => setMinStockLevel(e.target.value)} required min="0" step="0.01" />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Cost / Unit (PKR)</label>
                  <input type="number" value={costPerUnit} onChange={(e) => setCostPerUnit(e.target.value)} required min="0" step="0.01" />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: "16px", justifyContent: "center" }}>
                Save Item
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}